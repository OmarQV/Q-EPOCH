// Post-quantum keys and dual signatures (classical ECDSA + ML-DSA-65).
// A dual-signed message is valid only if BOTH signatures verify: the classical one keeps
// today's wallets and contracts working, the ML-DSA one keeps the agent safe after Q-day.
import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { bytesToHex, hexToBytes, keccak256, verifyMessage, type Address, type Hex, type LocalAccount } from "viem";

export const PQ_ALG = "ml-dsa-65" as const;

export interface PqKeys {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
}

/** A signer for one epoch: the classical account plus its ML-DSA-65 key pair. */
export interface DualSigner {
  account: LocalAccount;
  pq: PqKeys;
}

/** What a verifier knows about a signer: its address and (if published) its ML-DSA public key. */
export interface DualIdentity {
  address: Address;
  pqPublicKey: Uint8Array;
}

export interface DualSignature {
  ecdsa: Hex;
  mldsa: Hex;
}

/** New ML-DSA-65 key pair. Pass a 32-byte seed for a deterministic key (tests, demo agents). */
export function generatePqKeys(seed?: Uint8Array): PqKeys {
  return ml_dsa65.keygen(seed);
}

/** keccak256 of the ML-DSA public key: the value published in ENS as `pq.pubkey`. */
export function pqPubkeyHash(publicKey: Uint8Array): Hex {
  return keccak256(publicKey);
}

export function pqSign(message: Uint8Array, secretKey: Uint8Array): Hex {
  return bytesToHex(ml_dsa65.sign(message, secretKey));
}

export function pqVerify(signature: Hex | undefined, message: Uint8Array, publicKey: Uint8Array): boolean {
  if (!signature) return false;
  try {
    return ml_dsa65.verify(hexToBytes(signature), message, publicKey);
  } catch {
    return false; // malformed signature or key
  }
}

/** EIP-191 personal_sign over the raw bytes, so any EVM wallet can produce the classical half. */
export async function ecdsaSign(message: Uint8Array, account: LocalAccount): Promise<Hex> {
  return account.signMessage({ message: { raw: message } });
}

export async function ecdsaVerify(signature: Hex | undefined, message: Uint8Array, address: Address): Promise<boolean> {
  if (!signature) return false;
  try {
    return await verifyMessage({ address, message: { raw: message }, signature });
  } catch {
    return false;
  }
}

export async function dualSign(message: Uint8Array, signer: DualSigner): Promise<DualSignature> {
  return { ecdsa: await ecdsaSign(message, signer.account), mldsa: pqSign(message, signer.pq.secretKey) };
}

/** Rejects unless both halves are present and valid. */
export async function verifyDual(
  message: Uint8Array,
  signature: Partial<DualSignature> | undefined,
  identity: DualIdentity,
): Promise<boolean> {
  if (!signature?.ecdsa || !signature.mldsa) return false;
  return pqVerify(signature.mldsa, message, identity.pqPublicKey) && (await ecdsaVerify(signature.ecdsa, message, identity.address));
}
