import { describe, expect, it } from "vitest";
import { encodeEntry, parseEntry, profitAndLoss, type BookEntry } from "../src/books.ts";

const e = (kind: BookEntry["kind"], tinybars: string, counterparty: string): BookEntry => ({
  v: 1,
  kind,
  tinybars,
  counterparty,
  ref: "0.0.1@1765000000.000000001",
  ts: 1765000000,
});

describe("RADAR books", () => {
  it("round-trips an entry and rejects malformed ones", () => {
    const x = e("revenue", "100000000", "0.0.42");
    expect(parseEntry(encodeEntry(x))).toEqual(x);
    expect(parseEntry("not json")).toBeNull();
    expect(parseEntry(encodeEntry({ ...x, tinybars: "-5" }))).toBeNull();
    expect(parseEntry(JSON.stringify({ ...x, kind: "gift" }))).toBeNull();
  });

  it("computes margin and ignores payments from our own accounts", () => {
    const pnl = profitAndLoss(
      [e("revenue", "200000000", "0.0.42"), e("revenue", "200000000", "0.0.42"), e("revenue", "500000000", "0.0.7"), e("cost", "50000000", "0.0.99")],
      ["0.0.7"],
    );
    expect(pnl).toEqual({ revenue: 400000000n, cost: 50000000n, margin: 350000000n, entries: 4, payers: ["0.0.42"] });
  });
});
