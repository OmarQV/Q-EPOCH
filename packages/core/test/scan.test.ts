import { describe, expect, it } from "vitest";
import type { PublicClient } from "viem";
import { QREADY_KEYS } from "../src/ens.ts";
import { generatePqKeys, pqPubkeyHash } from "../src/pq.ts";
import { scanAgent, signReport, verifyReport, type ScanDeps } from "../src/scan.ts";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { encodeRotationDocument } from "../src/migrate.ts";
import { PQ_ALG } from "../src/pq.ts";
import { signRotation } from "../src/rotation.ts";

const agentKey = generatePqKeys(new Uint8Array(32).fill(8));
const radar = generatePqKeys(new Uint8Array(32).fill(9));
const addr = "0x00000000000000000000000000000000000000a1" as const;

// Minimal stand-ins for viem clients: only the calls scanAgent makes.
const hexKey = (k: Uint8Array) => Buffer.from(k).toString("hex");
function deps(opts: { texts?: Record<string, string>; nonce: number; usdc?: bigint; docs?: Record<string, string> }): ScanDeps {
  const ens = {
    getEnsAddress: async () => addr,
    getEnsText: async ({ key }: { key: string }) => opts.texts?.[key] ?? null,
  } as unknown as PublicClient;
  const payout = {
    chain: { id: 8453 },
    getCode: async () => "0x",
    getTransactionCount: async () => opts.nonce,
    readContract: async () => opts.usdc ?? 0n,
  } as unknown as PublicClient;
  return { ens, payout, usdc: addr, probeTls: async () => "pq", fetchText: async (uri) => opts.docs?.[uri] ?? hexKey(agentKey.publicKey) };
}

const qready = {
  [QREADY_KEYS.alg]: "ml-dsa-65",
  [QREADY_KEYS.pubkey]: pqPubkeyHash(agentKey.publicKey),
  [QREADY_KEYS.pubkeyUri]: "https://example.org/k.pub",
  [QREADY_KEYS.epoch]: "1",
};

describe("RADAR scan", () => {
  it("scores a typical exposed classical x402 agent low", async () => {
    const r = await scanAgent({ name: "x.eth", url: "https://agent.example" }, deps({ nonce: 12, usdc: 120_000_000n }));
    expect(r.signals).toMatchObject({ keyExposed: true, exposedUsd: 120, pqTls: true, qReady: false });
    expect(r.score).toBe(0);
  });

  it("rewards a Q-READY record only when the served key matches the published hash", async () => {
    const ok = await scanAgent({ name: "radar.qepoch.eth" }, deps({ texts: qready, nonce: 0 }));
    expect(ok.signals.qReady).toBe(true);
    expect(ok.score).toBe(65);

    const gated = await scanAgent({ name: "radar.qepoch.eth" }, { ...deps({ texts: qready, nonce: 0 }), gateActive: async (a) => a === addr });
    expect(gated.signals.gateActive).toBe(true);
    expect(gated.score).toBe(75);
    const gateDown = await scanAgent({ name: "radar.qepoch.eth" }, { ...deps({ texts: qready, nonce: 0 }), gateActive: async () => Promise.reject(new Error("rpc")) });
    expect(gateDown.signals.gateActive).toBe(false);

    const wrong = deps({ texts: { ...qready, [QREADY_KEYS.pubkey]: pqPubkeyHash(radar.publicKey) }, nonce: 0 });
    expect((await scanAgent({ name: "radar.qepoch.eth" }, wrong)).signals.qReady).toBe(false);
  });

  it("signs the report with RADAR's ML-DSA key and detects tampering", async () => {
    const signed = signReport(await scanAgent({ address: addr }, deps({ nonce: 0 })), radar);
    expect(verifyReport(signed, radar.publicKey)).toBe(true);
    expect(verifyReport({ ...signed, report: { ...signed.report, score: 100 } }, radar.publicKey)).toBe(false);
  });

  it("adds the rotation bonus only for a verified rotation that installed the published key and epoch", async () => {
    const old = privateKeyToAccount(generatePrivateKey());
    const statement = { agent: "alice.qepoch.eth", epochOld: 1, epochNew: 2, alg: PQ_ALG, pubkeyHashNew: pqPubkeyHash(agentKey.publicKey), payoutNew: addr, timestamp: 1765000000 };
    const doc = encodeRotationDocument({ v: 1, rotation: await signRotation(statement, { account: old }, agentKey), oldAddress: old.address, newPqPubkeyUri: "k" });
    const texts = { ...qready, [QREADY_KEYS.epoch]: "2", [QREADY_KEYS.rotation]: "rot" };
    const migrated = await scanAgent({ name: "alice.qepoch.eth" }, deps({ texts, nonce: 0, docs: { rot: doc } }));
    expect(migrated.signals.rotationValid).toBe(true);
    expect(migrated.score).toBe(80);

    // Same rotation found on HCS for a bare address (no ENS records): it counts once it verifies.
    const viaHcs = await scanAgent({ address: addr }, { ...deps({ nonce: 0, docs: { rot: doc } }), findRotation: async () => "rot" });
    expect(viaHcs.signals).toMatchObject({ qReady: true, rotationValid: true, epoch: 2, keySource: "hcs" });
    expect(viaHcs.score).toBe(80);
    const other = await scanAgent({ address: "0x00000000000000000000000000000000000000b2" }, { ...deps({ nonce: 0, docs: { rot: doc } }), findRotation: async () => "rot" });
    expect(other.signals.qReady).toBe(false);

    const stale = await scanAgent({ name: "alice.qepoch.eth" }, deps({ texts: { ...texts, [QREADY_KEYS.epoch]: "3" }, nonce: 0, docs: { rot: doc } }));
    expect(stale.signals.rotationValid).toBe(false);
  });
});
