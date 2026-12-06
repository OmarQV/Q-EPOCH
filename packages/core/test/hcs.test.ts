import { describe, expect, it } from "vitest";
import { assembleChunks, parseHcsUri, type MirrorMessage } from "../src/hcs.ts";

const tx = { account_id: "0.0.1", transaction_valid_start: "1.0" };
const chunk = (seq: number, n: number, total: number, text: string, id: unknown = tx): MirrorMessage => ({
  sequence_number: seq,
  message: Buffer.from(text).toString("base64"),
  chunk_info: { initial_transaction_id: id, number: n, total },
});

describe("HCS documents", () => {
  it("parses hcs:// URIs", () => {
    expect(parseHcsUri("hcs://0.0.11761162/7")).toEqual({ topicId: "0.0.11761162", seq: 7 });
    expect(parseHcsUri("https://x")).toBeNull();
  });

  it("reassembles chunked documents and ignores later messages", () => {
    expect(assembleChunks([chunk(5, 1, 2, '{"a":'), chunk(6, 2, 2, "1}"), chunk(7, 1, 1, "next")])).toBe('{"a":1}');
    expect(assembleChunks([{ sequence_number: 1, message: Buffer.from("solo").toString("base64") }])).toBe("solo");
  });

  it("rejects missing or interleaved chunks", () => {
    expect(() => assembleChunks([chunk(5, 1, 3, "a"), chunk(6, 2, 3, "b")])).toThrow();
    expect(() => assembleChunks([chunk(5, 1, 2, "a"), chunk(6, 2, 2, "b", { other: 1 })])).toThrow();
  });
});
