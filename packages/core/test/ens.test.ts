import { describe, expect, it } from "vitest";
import { matchesPublishedKey, parseQReady, QREADY_KEYS, toTextRecords, type QReadyRecord } from "../src/ens.ts";
import { generatePqKeys, pqPubkeyHash, PQ_ALG } from "../src/pq.ts";

const keys = generatePqKeys(new Uint8Array(32).fill(5));
const record: QReadyRecord = {
  alg: PQ_ALG,
  pubkeyHash: pqPubkeyHash(keys.publicKey),
  pubkeyUri: "https://example.org/radar/epoch-1.pub",
  epoch: 1,
};
const asTexts = (r: QReadyRecord) => Object.fromEntries(toTextRecords(r).map((t) => [t.key, t.value]));

describe("Q-READY record", () => {
  it("round-trips through ENS text records", () => {
    expect(parseQReady(asTexts(record))).toEqual({ ...record, rotationUri: undefined, score: undefined });
    expect(toTextRecords(record).map((t) => t.key)).toEqual([QREADY_KEYS.alg, QREADY_KEYS.pubkey, QREADY_KEYS.epoch, QREADY_KEYS.pubkeyUri]);
  });

  it("is not Q-READY without alg or key hash, or with a bad epoch", () => {
    const t = asTexts(record);
    expect(parseQReady({})).toBeNull();
    expect(parseQReady({ ...t, [QREADY_KEYS.alg]: "ecdsa" })).toBeNull();
    expect(parseQReady({ ...t, [QREADY_KEYS.pubkey]: "0x1234" })).toBeNull();
    expect(parseQReady({ ...t, [QREADY_KEYS.epoch]: "0" })).toBeNull();
    expect(parseQReady({ ...t, [QREADY_KEYS.epoch]: "two" })).toBeNull();
  });

  it("accepts only the public key that matches the published hash", () => {
    expect(matchesPublishedKey(record, keys.publicKey)).toBe(true);
    expect(matchesPublishedKey(record, generatePqKeys(new Uint8Array(32).fill(6)).publicKey)).toBe(false);
  });
});
