"use client";
// Free readiness preview. A short "RADAR bot" animation runs while the scan is in flight (at least MIN_MS so
// every step is readable), then the findings appear one by one.
import { useEffect, useRef, useState } from "react";
import { useI18n } from "../../lib/i18n";

type Signals = { keyExposed: boolean; exposedUsd: number; pqTls: boolean; qReady: boolean; epoch: number; rotationValid: boolean; gateActive: boolean; keySource?: "ens" | "hcs" | null };
type Preview = { target: { name?: string; address?: string }; address: string | null; score: number; breakdown: Record<string, number>; signals: Signals };

const MIN_MS = 2600;
const STEPS = ["scan.s1", "scan.s2", "scan.s3", "scan.s4", "scan.s5"] as const;
const tone = (s: number) => (s >= 70 ? "good" : s >= 40 ? "warn" : "bad");
const short = (a: string) => `${a.slice(0, 8)}…${a.slice(-6)}`;

function Bot() {
  return (
    <svg viewBox="0 0 120 120" className="bot" aria-hidden>
      <circle cx="60" cy="60" r="56" className="bot-ring" />
      <path d="M60 60 L60 4 A56 56 0 0 1 108 32 Z" className="bot-sweep" />
      <line x1="60" y1="22" x2="60" y2="34" className="bot-stroke" />
      <circle cx="60" cy="19" r="4" className="bot-led" />
      <rect x="32" y="34" width="56" height="44" rx="14" className="bot-head" />
      <rect x="39" y="45" width="42" height="18" rx="9" className="bot-visor" />
      <g className="bot-eyes">
        <circle cx="51" cy="54" r="3.6" />
        <circle cx="69" cy="54" r="3.6" />
      </g>
      <rect x="44" y="82" width="32" height="16" rx="6" className="bot-head" />
      <path d="M48 90 h24" className="bot-stroke" />
    </svg>
  );
}

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

function Gauge({ score }: { score: number }) {
  const c = 2 * Math.PI * 52;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setShown(score), 50);
    return () => clearTimeout(id);
  }, [score]);
  return (
    <svg viewBox="0 0 120 120" className={`gauge t-${tone(score)}`} role="img" aria-label={`score ${score} of 100`}>
      <circle cx="60" cy="60" r="52" className="gauge-track" />
      <circle cx="60" cy="60" r="52" className="gauge-fill" strokeDasharray={c} strokeDashoffset={c * (1 - shown / 100)} />
      <text x="60" y="66" textAnchor="middle" className="gauge-num">
        <CountUp to={score} />
      </text>
      <text x="60" y="86" textAnchor="middle" className="gauge-of">
        / 100
      </text>
    </svg>
  );
}

export function Scanner({ examples }: { examples: string[] }) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [res, setRes] = useState<Preview | null>(null);
  const [err, setErr] = useState("");
  const view = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (busy || res || err) view.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [busy, res, err]);

  useEffect(() => {
    const q0 = new URLSearchParams(location.search).get("q");
    if (q0) scan(q0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!busy) return;
    setStep(0);
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), MIN_MS / STEPS.length);
    return () => clearInterval(id);
  }, [busy]);

  async function scan(value: string) {
    setQ(value);
    setBusy(true);
    setErr("");
    setRes(null);
    const wait = new Promise((r) => setTimeout(r, MIN_MS));
    try {
      const r = await fetch(`/api/preview?q=${encodeURIComponent(value)}`);
      const j = await r.json();
      await wait;
      if (!r.ok) throw new Error(j.error ?? "scan failed");
      setRes(j);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const s = res?.signals;
  const label = res?.target.name ?? res?.address ?? "";
  const rows = s
    ? [
        { c: "v", body: <><span className="k">{t("scan.r.address")}</span> <span className="mono">{res!.target.name ? `${res!.target.name} → ` : ""}{res!.address ? short(res!.address) : "—"}</span></> },
        { c: s.qReady ? "v" : "x", body: <><span className="k">{t("scan.r.status")}</span> <span className={`pill ${s.qReady ? "pill-good" : "pill-bad"}`}>{s.qReady ? t("scan.r.ready") : t("scan.r.notready")}</span></> },
        { c: s.keyExposed ? "x" : "v", body: <>{s.keyExposed ? t("scan.r.exposed") : t("scan.r.notexposed")}{s.keyExposed && s.exposedUsd ? <b className="bad"> · ${s.exposedUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {t("scan.r.atrisk")}</b> : null}</> },
        { c: s.qReady ? "v" : "x", body: <>{s.qReady ? `${t("scan.r.pq")} ${s.epoch}${s.keySource === "hcs" ? ` · ${t("scan.r.onhcs")}` : ""}` : t("scan.r.nopq")}</> },
        { c: s.rotationValid ? "v" : "o", body: <>{s.rotationValid ? t("scan.r.rot") : t("scan.r.norot")}</> },
        { c: s.gateActive ? "v" : "o", body: <>{s.gateActive ? t("scan.r.gate") : t("scan.r.nogate")}</> },
      ]
    : [];

  const GATE_HOW = "https://github.com/OmarQV/Q-EPOCH#sponsor-integrations-live-on-testnets";
  const boosts = s
    ? [
        s.keyExposed && { k: "boost.exposed" as const, pts: `+${-(res!.breakdown.keyExposed ?? 0) - (res!.breakdown.moneyAtRisk ?? 0)}`, href: "#migrate" },
        !s.qReady && { k: "boost.pq" as const, pts: "+30", href: "#migrate" },
        !s.rotationValid && { k: "boost.rot" as const, pts: "+15", href: "#migrate" },
        !s.gateActive && { k: "boost.gate" as const, pts: "+10", href: GATE_HOW },
        !s.pqTls && { k: "boost.tls" as const, pts: "+10", href: "" },
      ].filter((b): b is { k: "boost.exposed" | "boost.pq" | "boost.rot" | "boost.gate" | "boost.tls"; pts: string; href: string } => !!b)
    : [];

  return (
    <div className="scanner" id="scanner">
      <form
        className="scan-bar"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) scan(q.trim());
        }}
      >
        <span className="scan-icon" aria-hidden>
          ◎
        </span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("scan.placeholder")} aria-label={t("scan.placeholder")} />
        <button type="submit" disabled={busy}>
          {busy ? t("scan.busy") : t("scan.button")}
        </button>
      </form>
      <div className="try">
        {t("scan.try")}
        {examples.map((x) => (
          <button key={x} type="button" className="chip-btn" onClick={() => scan(x)} disabled={busy}>
            {x}
          </button>
        ))}
        <span className="try-note">· {t("scan.wallet")}</span>
      </div>

      <div ref={view}>
      {busy && (
        <div className="scan-card scanning" aria-live="polite">
          <Bot />
          <ol className="scan-steps">
            {STEPS.map((k, i) => (
              <li key={k} className={i < step ? "done" : i === step ? "now" : ""}>
                {t(k)}
              </li>
            ))}
          </ol>
        </div>
      )}
      {err && <div className="scan-card error">{err}</div>}
      {res && s && (
        <div className={`scan-card result t-${tone(res.score)}`} aria-live="polite">
          <div className="reveal" style={{ animationDelay: `${rows.length * 160}ms` }}>
            <Gauge score={res.score} />
            <div className="gauge-cap">{t("scan.r.score")}</div>
          </div>
          <div className="scan-detail">
            <ol className="findings">
              {rows.map((r, i) => (
                <li key={i} className={`reveal ${r.c}`} style={{ animationDelay: `${i * 160}ms` }}>
                  <span className="n">{i + 1}</span>
                  <span>{r.body}</span>
                </li>
              ))}
            </ol>
            {boosts.length > 0 && (
              <div className="reveal boost" style={{ animationDelay: `${(rows.length + 1) * 160}ms` }}>
                <div className="boost-title">{t("boost.title")}</div>
                {boosts.map((b) => (
                  <div key={b.k} className="boost-row">
                    <b className="pts">{b.pts}</b>
                    <span>{t(b.k)}</span>
                    {b.href && (
                      <a href={b.href} target={b.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                        {t(b.href.startsWith("#") ? "boost.go" : "boost.how")}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="reveal links" style={{ animationDelay: `${(rows.length + 2) * 160}ms` }}>
              <a className="signed-link" href={`/scan?q=${encodeURIComponent(label)}`}>
                {t("scan.r.signed")}
              </a>
              {!s.qReady && (
                <a className="signed-link" href="#migrate">
                  {t("scan.r.migrate")}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
