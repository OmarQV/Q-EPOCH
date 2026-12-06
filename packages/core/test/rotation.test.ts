import { describe, expect, it } from "vitest";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { generatePqKeys, pqPubkeyHash, PQ_ALG } from "../src/pq.ts";
import { signRotation, verifyRotation, type RotationStatement } from "../src/rotation.ts";

const oldAccount = privateKeyToAccount(generatePrivateKey()); // classical epoch-1 agent
const newPq = generatePqKeys(new Uint8Array(32).fill(2));
const payout = privateKeyToAccount(generatePrivateKey()).address;

const statement: RotationStatement = {
  agent: "alice.qepoch.eth",
  epochOld: 1,
  epochNew: 2,
  alg: PQ_ALG,
  pubkeyHashNew: pqPubkeyHash(newPq.publicKey),
  payoutNew: payout,
  timestamp: 1765000000,
};
const old = { address: oldAccount.address };

describe("Epoch Rotation Statement", () => {
  it("is valid when signed by the old and the new key", async () => {
    const signed = await signRotation(statement, { account: oldAccount }, newPq);
    expect(await verifyRotation(signed, old, newPq.publicKey)).toEqual({ ok: true });
  });

  it("is invalid with only one signature", async () => {
    const signed = await signRotation(statement, { account: oldAccount }, newPq);
    expect((await verifyRotation({ ...signed, sigOld: {} }, old, newPq.publicKey)).ok).toBe(false);
    expect((await verifyRotation({ ...signed, sigNew: "0x" }, old, newPq.publicKey)).ok).toBe(false);
  });

  it("rejects a hijack: attacker's old key or a swapped payout", async () => {
    const attacker = privateKeyToAccount(generatePrivateKey());
    const forged = await signRotation(statement, { account: attacker }, newPq);
    expect((await verifyRotation(forged, old, newPq.publicKey)).ok).toBe(false);

    const signed = await signRotation(statement, { account: oldAccount }, newPq);
    const swapped = { ...signed, statement: { ...statement, payoutNew: attacker.address } };
    expect((await verifyRotation(swapped, old, newPq.publicKey)).ok).toBe(false);
  });

  it("rejects a key that does not match pubkey_hash_new and skipped epochs", async () => {
    const other = generatePqKeys(new Uint8Array(32).fill(3));
    const signed = await signRotation(statement, { account: oldAccount }, other);
    expect(await verifyRotation(signed, old, other.publicKey)).toMatchObject({ ok: false, reason: expect.stringMatching(/pubkey_hash_new/) });

    const skip = await signRotation({ ...statement, epochNew: 3 }, { account: oldAccount }, newPq);
    expect((await verifyRotation(skip, old, newPq.publicKey)).ok).toBe(false);
  });

  it("requires a dual old signature once the agent already has a PQ key (epoch 2 -> 3)", async () => {
    const pq2 = newPq;
    const pq3 = generatePqKeys(new Uint8Array(32).fill(4));
    const next = { ...statement, epochOld: 2, epochNew: 3, pubkeyHashNew: pqPubkeyHash(pq3.publicKey) };
    const old2 = { address: oldAccount.address, pqPublicKey: pq2.publicKey };

    const dual = await signRotation(next, { account: oldAccount, pq: pq2 }, pq3);
    expect(await verifyRotation(dual, old2, pq3.publicKey)).toEqual({ ok: true });

    const classicalOnly = await signRotation(next, { account: oldAccount }, pq3);
    expect((await verifyRotation(classicalOnly, old2, pq3.publicKey)).ok).toBe(false);
  });
});
