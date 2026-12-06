"use client";
import { useState } from "react";

type Signals = { keyExposed: boolean; exposedUsd: number; pqTls: boolean; qReady: boolean; epoch: number; rotationValid: boolean; gateActive: boolean };
type Preview = { target: { name?: string; address?: string }; address: string | null; score: number; breakdown: Record<string, number>; signals: Signals };

const tone = (s: number) => (s >= 70 ? "good" : s >= 40 ? "warn" : "bad");

function Gauge({ score }: { score: number }) {
  const c = 2 * Math.PI * 52;
  return (
    <svg viewBox="0 0 120 120" className={`gauge t-${tone(score)}`} role="img" aria-label={`score ${score} of 100`}>
      <circle cx="60" cy="60" r="52" className="gauge-track" />
      <circle cx="60" cy="60" r="52" className="gauge-fill" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
      <text x="60" y="66" textAnchor="middle" className="gauge-num">
        {score}
      </text>
      <text x="60" y="86" textAnchor="middle" className="gauge-of">
        / 100
      </text>
    </svg>
  );
}

export function Scanner({ examples }: { examples: string[] }) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Preview | null>(null);
  const [err, setErr] = useState("");

  async function scan(value: string) {
    setQ(value);
    setBusy(true);
    setErr("");
    setRes(null);
    try {
      const r = await fetch(`/api/preview?q=${encodeURIComponent(value)}`);
      const j = await r.json();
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
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Scan an agent: name.eth or 0x… address" aria-label="ENS name or address" />
        <button type="submit" disabled={busy}>
          {busy ? "Scanning…" : "Scan"}
        </button>
      </form>
      <div className="try">
        Try:{" "}
        {examples.map((x) => (
          <button key={x} type="button" className="chip-btn" onClick={() => scan(x)}>
            {x}
          </button>
        ))}
      </div>

      {busy && <div className="scan-card loading">Reading ENS, the payout wallet and the key documents…</div>}
      {err && <div className="scan-card error">{err}</div>}
      {res && s && (
        <div className={`scan-card t-${tone(res.score)}`}>
          <Gauge score={res.score} />
          <div className="scan-detail">
            <div className="scan-title">
              <span className="mono">{label}</span>
              <span className={`pill ${s.qReady ? "pill-good" : "pill-bad"}`}>{s.qReady ? "Q-READY" : "NOT READY"}</span>
            </div>
            <ul className="checks">
              <li className={s.keyExposed ? "x" : "v"}>{s.keyExposed ? `Classical key exposed${s.exposedUsd ? ` · $${s.exposedUsd.toLocaleString("en-US")} at risk` : ""}` : "Classical key not exposed"}</li>
              <li className={s.qReady ? "v" : "x"}>{s.qReady ? `Post-quantum key (ML-DSA-65) · epoch ${s.epoch}` : "No post-quantum key published"}</li>
              <li className={s.rotationValid ? "v" : "o"}>{s.rotationValid ? "Key rotation verified" : "No key rotation yet"}</li>
              <li className={s.gateActive ? "v" : "o"}>{s.gateActive ? "Pays through a GATE" : "No GATE"}</li>
            </ul>
            <a className="signed-link" href={`/scan?q=${encodeURIComponent(label)}`}>
              Get the ML-DSA-signed report · 1 HBAR via x402 →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
