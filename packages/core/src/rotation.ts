// P2 · Epoch Rotation Statement: moves an agent from one key generation to the next.
// Signed by the OLD key (authorizes the move) and the NEW ML-DSA key (proves possession),
// so nobody can hijack a migration with only one of them.
import type { Address, Hex, LocalAccount } from "viem";
import { ecdsaSign, ecdsaVerify, PQ_ALG, pqPubkeyHash, pqSign, pqVerify, verifyDual, type DualSignature, type PqKeys } from "./pq.ts";

export interface RotationStatement {
  agent: string; // ENS name, e.g. alice.qepoch.eth
  epochOld: number;
  epochNew: number;
  alg: typeof PQ_ALG;
  pubkeyHashNew: Hex; // keccak256 of the new ML-DSA public key (ENS `pq.pubkey`)
  payoutNew: Address; // fresh, never-spent payout address
  timestamp: number; // unix seconds
}

export interface SignedRotation {
  statement: RotationStatement;
  sigOld: Partial<DualSignature>; // ECDSA only for a classical epoch-1 agent; ECDSA + ML-DSA after that
  sigNew: Hex; // ML-DSA-65 by the new key
}

/** The old epoch's signer. Agents migrating for the first time only have the classical key. */
export interface OldSigner {
  account: LocalAccount;
  pq?: PqKeys;
}

/** What a verifier knows about the old epoch (from ENS / the previous statement). */
export interface OldIdentity {
  address: Address;
  pqPublicKey?: Uint8Array;
}

const DOMAIN = "q-epoch/rotation/v1\n";

/** Canonical bytes: domain tag + JSON with a fixed key order (the spec's snake_case names). */
export function encodeRotation(s: RotationStatement): Uint8Array {
  const json = JSON.stringify({
    agent: s.agent,
    epoch_old: s.epochOld,
    epoch_new: s.epochNew,
    alg: s.alg,
    pubkey_hash_new: s.pubkeyHashNew,
    payout_new: s.payoutNew,
    timestamp: s.timestamp,
  });
  return new TextEncoder().encode(DOMAIN + json);
}

export async function signRotation(statement: RotationStatement, oldSigner: OldSigner, newPq: PqKeys): Promise<SignedRotation> {
  const bytes = encodeRotation(statement);
  const sigOld: Partial<DualSignature> = { ecdsa: await ecdsaSign(bytes, oldSigner.account) };
  if (oldSigner.pq) sigOld.mldsa = pqSign(bytes, oldSigner.pq.secretKey);
  return { statement, sigOld, sigNew: pqSign(bytes, newPq.secretKey) };
}

export type RotationCheck = { ok: true } | { ok: false; reason: string };

export async function verifyRotation(
  signed: SignedRotation,
  old: OldIdentity,
  newPqPublicKey: Uint8Array,
): Promise<RotationCheck> {
  const s = signed.statement;
  const bytes = encodeRotation(s);
  if (s.alg !== PQ_ALG) return { ok: false, reason: `unsupported alg ${s.alg}` };
  if (!Number.isInteger(s.epochOld) || s.epochOld < 1 || s.epochNew !== s.epochOld + 1)
    return { ok: false, reason: "epoch_new must be epoch_old + 1" };
  if (pqPubkeyHash(newPqPublicKey) !== s.pubkeyHashNew.toLowerCase())
    return { ok: false, reason: "new public key does not match pubkey_hash_new" };
  const oldOk = old.pqPublicKey
    ? await verifyDual(bytes, signed.sigOld, { address: old.address, pqPublicKey: old.pqPublicKey })
    : await ecdsaVerify(signed.sigOld?.ecdsa, bytes, old.address);
  if (!oldOk) return { ok: false, reason: "old-key signature missing or invalid" };
  if (!pqVerify(signed.sigNew, bytes, newPqPublicKey)) return { ok: false, reason: "new-key signature missing or invalid" };
  return { ok: true };
}
