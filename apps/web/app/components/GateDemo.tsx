"use client";
// GATE demo: asks /api/gate-check for the two on-chain checks the Bloxchain account runs (signer role, payee
// whitelist), then animates the payment along Alice → GATE → payee, stopping at the GATE when it is refused.
import { useState } from "react";
import { useI18n } from "../../lib/i18n";

type Check = {
  account: string;
  payer: string;
  signer: "current" | "retired";
  signerAddress: string;
  to: string;
  toAddress: string;
  toQReady: boolean;
  hasRole: boolean;
  whitelisted: boolean;
  verdict: "allowed" | "TargetNotWhitelisted" | "SignerNotAuthorized";
};

const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

export function GateDemo({ payer, epoch, payees, account }: { payer: string; epoch: number; payees: string[]; account: string }) {
  const { t } = useI18n();
  const [signer, setSigner] = useState<"current" | "retired">("current");
  const [to, setTo] = useState(payees[0]);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Check | null>(null);
  const [err, setErr] = useState("");
  const [run, setRun] = useState(0);

  async function send() {
    setBusy(true);
    setErr("");
    setRes(null);
    const wait = new Promise((r) => setTimeout(r, 1200));
    try {
      const r = await fetch(`/api/gate-check?signer=${signer}&to=${encodeURIComponent(to)}`);
      const j = await r.json();
      await wait;
      if (!r.ok) throw new Error(j.error ?? "check failed");
      setRes(j);
      setRun((n) => n + 1);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const ok = res?.verdict === "allowed";
  const state = busy ? "busy" : res ? (ok ? "allowed" : "rejected") : "idle";
  const payerShort = payer.split(".")[0];
  return (
    <div className="gate-demo">
      <div className="gate-controls">
        <div className="field">
          <div className="field-label">
            <span className="num">1</span> {t("demo.key")}
          </div>
          <div className="seg">
            <button type="button" className={signer === "current" ? "on" : ""} onClick={() => setSigner("current")}>
              🔑 {t("demo.current", { n: epoch })}
            </button>
            <button type="button" className={signer === "retired" ? "on" : ""} onClick={() => setSigner("retired")}>
              🗝 {t("demo.retired", { n: Math.max(1, epoch - 1) })}
            </button>
          </div>
        </div>
        <div className="field">
          <div className="field-label">
            <span className="num">2</span> {t("demo.payee")}
          </div>
          <div className="seg">
            {payees.map((p) => (
              <button key={p} type="button" className={to === p ? "on" : ""} onClick={() => setTo(p)}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={send} disabled={busy}>
          {busy ? t("demo.busy") : <>
            <span className="num inv">3</span> {t("demo.send")} →
          </>}
        </button>
      </div>

      <div className={`gate-stage ${state}`}>
        <div className="flow" key={run}>
          <div className="node">
            <div className="avatar">{payerShort[0]?.toUpperCase()}</div>
            <div className="node-label mono">{payerShort}</div>
            <div className="node-sub">{signer === "current" ? `epoch ${epoch}` : `epoch ${Math.max(1, epoch - 1)}`}</div>
          </div>
          <div className="wire w1">
            <i className="coin" />
          </div>
          <div className="node gate-node">
            <div className="avatar gate">⛨</div>
            <div className="node-label">GATE</div>
            <div className="node-sub mono">{short(account)}</div>
          </div>
          <div className="wire w2">
            <i className="coin" />
          </div>
          <div className="node">
            <div className="avatar">{to.split(".")[0][0]?.toUpperCase()}</div>
            <div className="node-label mono">{to.split(".")[0]}</div>
            <div className="node-sub">{res ? (res.toQReady ? "Q-READY" : "NOT READY") : "…"}</div>
          </div>
        </div>
        {state === "idle" && <div className="idle-text">{err || t("demo.idle")}</div>}
        {state === "busy" && <div className="idle-text">{t("demo.busy")}</div>}
        {res && (
          <div className="printer" key={`p${run}`}>
            <div className="slot" />
            <div className="paper-clip">
              <div className="paper">
                <div className="r-head mono">
                  <span>{t("demo.receipt")}</span>
                  <span>#{String(run).padStart(4, "0")}</span>
                </div>
                <div className="r-row mono"><span>from</span><span>{res.payer}</span></div>
                <div className="r-row mono"><span>to</span><span>{res.to}</span></div>
                <div className="r-row mono"><span>amount</span><span>0.0001 ETH</span></div>
                <div className="r-row mono"><span>signer</span><span>{short(res.signerAddress)}</span></div>
                <div className="verdict">{ok ? t("demo.allowed") : t("demo.rejected")}</div>
                {!ok && <div className="reason mono">{res.verdict}()</div>}
                <ul className="checks">
                  <li className={res.hasRole ? "v" : "x"}>{t(res.hasRole ? "demo.role.yes" : "demo.role.no", { a: short(res.signerAddress) })}</li>
                  <li className={res.toQReady ? "v" : "x"}>{t(res.toQReady ? "demo.q.yes" : "demo.q.no", { n: res.to })}</li>
                  <li className={res.whitelisted ? "v" : "x"}>{t(res.whitelisted ? "demo.w.yes" : "demo.w.no")}</li>
                </ul>
                <div className="r-foot mono">Bloxchain · Sepolia · {short(res.account)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
      <p className="fine gate-fine">
        {t("demo.fine", { acc: short(account) })}{" "}
        <a href={`https://sepolia.etherscan.io/address/${account}`} target="_blank" rel="noreferrer">
          Etherscan ↗
        </a>
      </p>
    </div>
  );
}
