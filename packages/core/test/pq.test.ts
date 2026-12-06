import { describe, expect, it } from "vitest";
import { privateKeyToAccount, generatePrivateKey } from "viem/accounts";
import { dualSign, generatePqKeys, pqPubkeyHash, verifyDual, type DualSigner } from "../src/pq.js";

const msg = new TextEncoder().encode("pay 10 USDC to alice.qepoch.eth epoch=2 nonce=42");

function signer(seedByte: number): DualSigner {
  return { account: privateKeyToAccount(generatePrivateKey()), pq: generatePqKeys(new Uint8Array(32).fill(seedByte)) };
}
const id = (s: DualSigner) => ({ address: s.account.address, pqPublicKey: s.pq.publicKey });

describe("pq keys", () => {
  it("is deterministic from a seed and hashes to a 32-byte keccak", () => {
    const a = generatePqKeys(new Uint8Array(32).fill(1));
    const b = generatePqKeys(new Uint8Array(32).fill(1));
    expect(a.publicKey).toHaveLength(1952);
    expect(pqPubkeyHash(a.publicKey)).toBe(pqPubkeyHash(b.publicKey));
    expect(pqPubkeyHash(a.publicKey)).toMatch(/^0x[0-9a-f]{64}$/);
  });
});

describe("dual signature", () => {
  const alice = signer(7);

  it("accepts a message signed with both keys", async () => {
    const sig = await dualSign(msg, alice);
    expect(await verifyDual(msg, sig, id(alice))).toBe(true);
  });

  it("rejects when either signature is missing", async () => {
    const sig = await dualSign(msg, alice);
    expect(await verifyDual(msg, { ecdsa: sig.ecdsa }, id(alice))).toBe(false);
    expect(await verifyDual(msg, { mldsa: sig.mldsa }, id(alice))).toBe(false);
    expect(await verifyDual(msg, undefined, id(alice))).toBe(false);
  });

  it("rejects a tampered message", async () => {
    const sig = await dualSign(msg, alice);
    const bad = msg.slice();
    bad[4] ^= 1;
    expect(await verifyDual(bad, sig, id(alice))).toBe(false);
  });

  it("rejects when one half comes from another signer", async () => {
    const mallory = signer(9);
    const a = await dualSign(msg, alice);
    const m = await dualSign(msg, mallory);
    expect(await verifyDual(msg, { ecdsa: a.ecdsa, mldsa: m.mldsa }, id(alice))).toBe(false);
    expect(await verifyDual(msg, { ecdsa: m.ecdsa, mldsa: a.mldsa }, id(alice))).toBe(false);
  });
});
