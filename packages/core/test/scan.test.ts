import { describe, expect, it } from "vitest";
import type { PublicClient } from "viem";
import { QREADY_KEYS } from "../src/ens.js";
import { generatePqKeys, pqPubkeyHash } from "../src/pq.js";
import { scanAgent, signReport, verifyReport, type ScanDeps } from "../src/scan.js";

const agentKey = generatePqKeys(new Uint8Array(32).fill(8));
const radar = generatePqKeys(new Uint8Array(32).fill(9));
const addr = "0x00000000000000000000000000000000000000a1" as const;

// Minimal stand-ins for viem clients: only the calls scanAgent makes.
function deps(opts: { texts?: Record<string, string>; nonce: number; usdc?: bigint }): ScanDeps {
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
  return { ens, payout, usdc: addr, probeTls: async () => "pq", fetchKey: async () => agentKey.publicKey };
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

    const wrong = deps({ texts: { ...qready, [QREADY_KEYS.pubkey]: pqPubkeyHash(radar.publicKey) }, nonce: 0 });
    expect((await scanAgent({ name: "radar.qepoch.eth" }, wrong)).signals.qReady).toBe(false);
  });

  it("signs the report with RADAR's ML-DSA key and detects tampering", async () => {
    const signed = signReport(await scanAgent({ address: addr }, deps({ nonce: 0 })), radar);
    expect(verifyReport(signed, radar.publicKey)).toBe(true);
    expect(verifyReport({ ...signed, report: { ...signed.report, score: 100 } }, radar.publicKey)).toBe(false);
  });
});
