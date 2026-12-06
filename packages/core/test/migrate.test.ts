import { describe, expect, it } from "vitest";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import {
  assertCanPay,
  encodeRotationDocument,
  parseRotationDocument,
  reconcile,
  verifyRotationDocument,
  type RotationDocument,
} from "../src/migrate.ts";
import { generatePqKeys, pqPubkeyHash, PQ_ALG } from "../src/pq.ts";
import { signRotation } from "../src/rotation.ts";

describe("pause and reconcile", () => {
  it("blocks new payments while paused", () => {
    expect(() => assertCanPay("paused")).toThrow(/paused/);
    expect(() => assertCanPay("active")).not.toThrow();
  });

  it("drops settled orders, re-issues the rest once, never twice", () => {
    const a = { id: "a", to: "x", amount: "1" };
    const b = { id: "b", to: "y", amount: "2" };
    const r = reconcile([a, b, b], new Set(["a"]));
    expect(r.settled).toEqual([a]);
    expect(r.reissue).toEqual([b]);
  });
});

describe("rotation document", () => {
  const old = privateKeyToAccount(generatePrivateKey());
  const pq2 = generatePqKeys(new Uint8Array(32).fill(11));
  const keys: Record<string, Uint8Array> = { "hcs://0.0.1/2": pq2.publicKey };
  const fetchKey = async (uri: string) => keys[uri] ?? Promise.reject(new Error("not found"));

  async function doc(): Promise<RotationDocument> {
    const statement = {
      agent: "alice.qepoch.eth",
      epochOld: 1,
      epochNew: 2,
      alg: PQ_ALG,
      pubkeyHashNew: pqPubkeyHash(pq2.publicKey),
      payoutNew: privateKeyToAccount(generatePrivateKey()).address,
      timestamp: 1765000000,
    };
    return { v: 1, rotation: await signRotation(statement, { account: old }, pq2), oldAddress: old.address, newPqPubkeyUri: "hcs://0.0.1/2" };
  }

  it("round-trips and verifies against the keys it points to", async () => {
    const d = parseRotationDocument(encodeRotationDocument(await doc()))!;
    expect(await verifyRotationDocument(d, fetchKey)).toEqual({ ok: true });
  });

  it("fails if a key cannot be fetched or the old address is swapped", async () => {
    const d = await doc();
    expect((await verifyRotationDocument({ ...d, newPqPubkeyUri: "hcs://0.0.1/9" }, fetchKey)).ok).toBe(false);
    expect((await verifyRotationDocument({ ...d, oldAddress: privateKeyToAccount(generatePrivateKey()).address }, fetchKey)).ok).toBe(false);
    expect(parseRotationDocument("{}")).toBeNull();
  });
});
