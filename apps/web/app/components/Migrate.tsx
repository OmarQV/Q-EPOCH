"use client";
// In-browser MIGRATE for a classical (epoch 1) agent: the visitor's wallet signs the Epoch Rotation Statement
// (personal_sign, no gas), a fresh ML-DSA-65 key generated here signs it too, and /api/migrate publishes it on HCS.
// Deep imports keep the Hedera SDK out of the browser bundle (the core index pulls it in).
import { useState } from "react";
import { bytesToHex, createWalletClient, custom, formatEther, getAddress, hexToBigInt, isAddress, type Address, type EIP1193Provider, type Hex, type LocalAccount } from "viem";
import { generatePqKeys, PQ_ALG, pqPubkeyHash, type PqKeys } from "@qepoch/core/src/pq.ts";
import { signRotation, verifyRotation, type SignedRotation } from "@qepoch/core/src/rotation.ts";
import { useI18n } from "../../lib/i18n";

type Published = { topic: string; newPqPubkeyUri: string; rotationUri: string; records: { key: string; value: string }[] };
const ENS_APP = "https://sepolia.app.ens.domains";
const eth = () => (globalThis as { ethereum?: EIP1193Provider }).ethereum;
const CHAINS: Record<number, string> = { 1: "Ethereum", 11155111: "Sepolia", 8453: "Base", 84532: "Base Sepolia", 10: "Optimism", 42161: "Arbitrum", 137: "Polygon", 296: "Hedera testnet" };

/** A viem LocalAccount whose signMessage goes to the browser wallet (all ecdsaSign needs). */
function walletAccount(address: Address): LocalAccount {
  const wallet = createWalletClient({ transport: custom(eth()!) });
  return { address, type: "local", signMessage: ({ message }) => wallet.signMessage({ account: address, message }) } as LocalAccount;
}

// PKCS#8 PrivateKeyInfo for ML-DSA-65 in seed form (OID 2.16.840.1.101.3.4.3.18), the PEM OpenSSL 3.5+ reads.
const PKCS8_MLDSA65_SEED = [0x30, 0x34, 0x02, 0x01, 0x00, 0x30, 0x0b, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x03, 0x12, 0x04, 0x22, 0x80, 0x20];
export function mldsaPem(seed: Uint8Array, comment: string): string {
  const der = Uint8Array.from([...PKCS8_MLDSA65_SEED, ...seed]);
  const b64 = btoa(String.fromCharCode(...der)).replace(/.{64}/g, "$&\n");
  return `${comment}\n-----BEGIN PRIVATE KEY-----\n${b64}\n-----END PRIVATE KEY-----\n`;
}

export function Migrate() {
  const { t } = useI18n();
  const [addr, setAddr] = useState<Address | null>(null);
  const [wallet, setWallet] = useState<{ chain: string; balance: string } | null>(null);
  const [agent, setAgent] = useState("");
  const [payout, setPayout] = useState("");
  const [pq, setPq] = useState<{ keys: PqKeys; seed: Uint8Array } | null>(null);
  const [signed, setSigned] = useState<SignedRotation | null>(null);
  const [pub, setPub] = useState<Published | null>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const step = !addr ? 1 : !pq ? 2 : !signed ? 3 : !pub ? 4 : 5;

  async function run(label: string, f: () => Promise<void>) {
    setBusy(label);
    setErr("");
    try {
      await f();
    } catch (e) {
      setErr((e as { shortMessage?: string }).shortMessage ?? (e as Error).message);
    } finally {
      setBusy("");
    }
  }

  const connect = () =>
    run("connect", async () => {
      if (!eth()) throw new Error(t("mig.nowallet"));
      const [a] = await createWalletClient({ transport: custom(eth()!) }).requestAddresses();
      setAddr(getAddress(a));
      const [chainId, bal] = await Promise.all([
        eth()!.request({ method: "eth_chainId" }) as Promise<Hex>,
        eth()!.request({ method: "eth_getBalance", params: [a, "latest"] }) as Promise<Hex>,
      ]);
      const id = Number(chainId);
      setWallet({ chain: CHAINS[id] ?? `chain ${id}`, balance: `${Number(formatEther(hexToBigInt(bal))).toFixed(4)} ${id === 296 ? "HBAR" : "ETH"}` });
      setAgent((v) => v || getAddress(a));
      setPayout((v) => v || getAddress(a));
    });

  const keygen = () =>
    run("keygen", async () => {
      const seed = crypto.getRandomValues(new Uint8Array(32));
      setPq({ seed, keys: generatePqKeys(seed) });
    });

  function downloadSeed() {
    const label = (agent.trim() || addr!).replace(/[^a-zA-Z0-9.-]/g, "_");
    const blob = new Blob([mldsaPem(pq!.seed, `Q-EPOCH ML-DSA-65 private key · agent ${agent.trim() || addr} · epoch 2`)], { type: "application/x-pem-file" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `qepoch-${label}-epoch2.pem` });
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const sign = () =>
    run("sign", async () => {
      if (!isAddress(payout)) throw new Error("payout: invalid address");
      const statement = {
        agent: agent.trim() || addr!,
        epochOld: 1,
        epochNew: 2,
        alg: PQ_ALG,
        pubkeyHashNew: pqPubkeyHash(pq!.keys.publicKey),
        payoutNew: getAddress(payout),
        timestamp: Math.floor(Date.now() / 1000),
      };
      const s = await signRotation(statement, { account: walletAccount(addr!) }, pq!.keys);
      const check = await verifyRotation(s, { address: addr! }, pq!.keys.publicKey);
      if (!check.ok) throw new Error(check.reason);
      setSigned(s);
    });

  const publish = () =>
    run("publish", async () => {
      const r = await fetch("/api/migrate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ rotation: signed, oldAddress: addr, newPublicKey: bytesToHex(pq!.keys.publicKey) }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "publish failed");
      setPub(j);
    });

  const cls = (n: number) => `mig-step ${step > n ? "done" : step === n ? "now" : "todo"}`;
  const isName = agent.includes(".");
  return (
    <div className="migrate">
      <div className={cls(1)}>
        <div className="mig-n">1</div>
        <div className="mig-body">
          <h3>{t("mig.s1")}</h3>
          {addr ? (
            <>
              <div className="mono ok-line">✓ {addr}</div>
              {wallet && (
                <div className="wallet-chips">
                  <span>
                    {t("mig.network")} <b>{wallet.chain}</b>
                  </span>
                  <span>
                    {t("mig.balance")} <b>{wallet.balance}</b>
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="mig-cta">
              <div>
                <b>{t("mig.ready")}</b>
                <span>{t("mig.readysub")}</span>
              </div>
              <button type="button" className="btn-primary" onClick={connect} disabled={!!busy}>
                🦊 {busy === "connect" ? "…" : t("mig.s1b")}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={cls(2)}>
        <div className="mig-n">2</div>
        <div className="mig-body">
          <h3>{t("mig.s2")}</h3>
          {step >= 2 && !pq && (
            <>
              <label className="mig-field">
                <span>{t("mig.agent")}</span>
                <input value={agent} onChange={(e) => setAgent(e.target.value)} className="mono" />
              </label>
              <label className="mig-field">
                <span>{t("mig.payout")}</span>
                <input value={payout} onChange={(e) => setPayout(e.target.value)} className="mono" />
              </label>
              <button type="button" className="btn-primary" onClick={keygen} disabled={!!busy}>
                {t("mig.s2b")}
              </button>
            </>
          )}
          {pq && (
            <>
              <div className="mono ok-line">✓ ML-DSA-65 · pq.pubkey {pqPubkeyHash(pq.keys.publicKey).slice(0, 22)}…</div>
              <button type="button" className="btn-ghost small" onClick={downloadSeed}>
                ⤓ {t("mig.seed")}
              </button>
              <span className="fine"> {t("mig.seedwarn")}</span>
            </>
          )}
        </div>
      </div>

      <div className={cls(3)}>
        <div className="mig-n">3</div>
        <div className="mig-body">
          <h3>{t("mig.s3")}</h3>
          {step === 3 && (
            <button type="button" className="btn-primary" onClick={sign} disabled={!!busy}>
              {busy === "sign" ? "…" : t("mig.s3b")}
            </button>
          )}
          {signed && (
            <div className="mono ok-line">
              ✓ {t("mig.verified")} · ECDSA {signed.sigOld.ecdsa?.slice(0, 12)}… · ML-DSA {signed.sigNew.slice(0, 12)}…
            </div>
          )}
        </div>
      </div>

      <div className={cls(4)}>
        <div className="mig-n">4</div>
        <div className="mig-body">
          <h3>{t("mig.s4")}</h3>
          {step === 4 && (
            <button type="button" className="btn-primary" onClick={publish} disabled={!!busy}>
              {busy === "publish" ? "…" : t("mig.s4b")}
            </button>
          )}
          {pub && (
            <div className="mig-done">
              <p className="fine">{t("mig.free")}</p>
              <p>{t("mig.done")}</p>
              <table className="records mono">
                <tbody>
                  {pub.records.map((r) => (
                    <tr key={r.key}>
                      <td>{r.key}</td>
                      <td>{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="links">
                <a href={`/?q=${encodeURIComponent(isName ? agent.trim() : addr!)}#scanner`}>{t("mig.rescan")}</a>
                <a href={`https://hashscan.io/testnet/topic/${pub.topic}/messages`} target="_blank" rel="noreferrer">
                  HashScan ↗
                </a>
                {isName && (
                  <a href={`${ENS_APP}/${agent.trim()}?tab=records`} target="_blank" rel="noreferrer">
                    {t("mig.ensapp")}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      {err && <div className="mig-err">{err}</div>}
    </div>
  );
}
