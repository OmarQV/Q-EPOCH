"use client";
import { useState } from "react";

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
  const [signer, setSigner] = useState<"current" | "retired">("current");
  const [to, setTo] = useState(payees[0]);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Check | null>(null);
  const [err, setErr] = useState("");

  async function run() {
    setBusy(true);
    setErr("");
    setRes(null);
    try {
      const r = await fetch(`/api/gate-check?signer=${signer}&to=${encodeURIComponent(to)}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "check failed");
      setRes(j);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const ok = res?.verdict === "allowed";
  return (
    <div className="gate-demo">
      <div className="gate-controls">
        <div className="field">
          <div className="field-label">1 · {payer} signs with</div>
          <div className="seg">
            <button type="button" className={signer === "current" ? "on" : ""} onClick={() => setSigner("current")}>
              Current key · epoch {epoch}
            </button>
            <button type="button" className={signer === "retired" ? "on" : ""} onClick={() => setSigner("retired")}>
              Retired key · epoch {Math.max(1, epoch - 1)}
            </button>
          </div>
        </div>
        <div className="field">
          <div className="field-label">2 · and pays 0.0001 ETH to</div>
          <div className="seg">
            {payees.map((p) => (
              <button key={p} type="button" className={to === p ? "on" : ""} onClick={() => setTo(p)}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={run} disabled={busy}>
          {busy ? "Asking the GATE…" : "3 · Send through the GATE"}
        </button>
        <p className="fine">
          Reads the live state of the Bloxchain account{" "}
          <a href={`https://sepolia.etherscan.io/address/${account}`} target="_blank" rel="noreferrer">
            {short(account)}
          </a>{" "}
          on Sepolia: the signer role and the payee whitelist. Every case is also proven on-chain in the account&apos;s history.
        </p>
      </div>

      <div className={`gate-result ${res ? (ok ? "allowed" : "rejected") : "idle"}`}>
        {!res && !err && <div className="idle-text">Pick a key and a payee, then send.</div>}
        {err && <div className="idle-text">{err}</div>}
        {res && (
          <>
            <div className="verdict">{ok ? "ALLOWED" : "REJECTED"}</div>
            {!ok && <div className="reason mono">{res.verdict}()</div>}
            <ul className="checks">
              <li className={res.hasRole ? "v" : "x"}>
                Signer <span className="mono">{short(res.signerAddress)}</span> {res.hasRole ? "holds the agent role" : "has no role (retired key)"}
              </li>
              <li className={res.toQReady ? "v" : "x"}>
                {res.to} {res.toQReady ? "is Q-READY" : "is not Q-READY"}
              </li>
              <li className={res.whitelisted ? "v" : "x"}>Payee {res.whitelisted ? "is on the whitelist" : "is not on the whitelist"}</li>
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
