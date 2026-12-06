// P1 · Q-READY Record: how an agent publishes its post-quantum key in its ENS name (text records).
import type { Hex, PublicClient } from "viem";
import { PQ_ALG, pqPubkeyHash } from "./pq.js";

export const QREADY_KEYS = {
  alg: "pq.alg",
  pubkey: "pq.pubkey", // keccak256 of the ML-DSA public key (the key itself is 1,952 bytes)
  pubkeyUri: "pq.pubkey.uri", // where the full key is served; verified against pq.pubkey
  epoch: "pq.epoch",
  rotation: "pq.rotation", // URI of the latest Epoch Rotation Statement
  score: "pq.score", // RADAR's latest score
} as const;

export interface QReadyRecord {
  alg: typeof PQ_ALG;
  pubkeyHash: Hex;
  pubkeyUri?: string;
  epoch: number;
  rotationUri?: string;
  score?: string;
}

export type TextRecord = { key: string; value: string };

export function toTextRecords(r: QReadyRecord): TextRecord[] {
  const k = QREADY_KEYS;
  const out: TextRecord[] = [
    { key: k.alg, value: r.alg },
    { key: k.pubkey, value: r.pubkeyHash },
    { key: k.epoch, value: String(r.epoch) },
  ];
  if (r.pubkeyUri) out.push({ key: k.pubkeyUri, value: r.pubkeyUri });
  if (r.rotationUri) out.push({ key: k.rotation, value: r.rotationUri });
  if (r.score) out.push({ key: k.score, value: r.score });
  return out;
}

/** Returns null unless the name publishes a supported alg, a well-formed key hash and a positive epoch. */
export function parseQReady(texts: Partial<Record<string, string | null>>): QReadyRecord | null {
  const k = QREADY_KEYS;
  const alg = texts[k.alg];
  const pubkeyHash = texts[k.pubkey]?.toLowerCase();
  const epoch = Number(texts[k.epoch] ?? "1");
  if (alg !== PQ_ALG || !pubkeyHash || !/^0x[0-9a-f]{64}$/.test(pubkeyHash)) return null;
  if (!Number.isInteger(epoch) || epoch < 1) return null;
  return {
    alg,
    pubkeyHash: pubkeyHash as Hex,
    epoch,
    pubkeyUri: texts[k.pubkeyUri] ?? undefined,
    rotationUri: texts[k.rotation] ?? undefined,
    score: texts[k.score] ?? undefined,
  };
}

/** Live read through the Universal Resolver (works for ENSv2 names and subnames). */
export async function readQReady(client: PublicClient, name: string): Promise<QReadyRecord | null> {
  const keys = Object.values(QREADY_KEYS);
  const values = await Promise.all(keys.map((key) => client.getEnsText({ name, key }).catch(() => null)));
  return parseQReady(Object.fromEntries(keys.map((key, i) => [key, values[i]])));
}

/** A full public key only counts if it matches the hash the name publishes. */
export function matchesPublishedKey(record: QReadyRecord, publicKey: Uint8Array): boolean {
  return pqPubkeyHash(publicKey) === record.pubkeyHash.toLowerCase();
}
