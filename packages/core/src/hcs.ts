// Public documents (ML-DSA public keys, rotation statements) stored on Hedera Consensus Service.
// URI form: hcs://<topicId>/<sequenceNumber of the first chunk>. Large documents are chunked by
// the SDK; a single-writer topic keeps the chunks consecutive.
import { Client, TopicMessageSubmitTransaction } from "@hiero-ledger/sdk";

const MIRROR = "https://testnet.mirrornode.hedera.com";

export async function publishDocument(client: Client, topicId: string, text: string): Promise<string> {
  const responses = await new TopicMessageSubmitTransaction().setTopicId(topicId).setMessage(text).setMaxChunks(20).executeAll(client);
  const first = await responses[0]!.getReceipt(client);
  for (const r of responses.slice(1)) await r.getReceipt(client);
  return `hcs://${topicId}/${first.topicSequenceNumber!.toString()}`;
}

export interface MirrorMessage {
  sequence_number: number;
  message: string; // base64
  chunk_info?: { initial_transaction_id: unknown; number: number; total: number } | null;
}

/** Joins the chunks of one document; throws if any chunk is missing or belongs to another message. */
export function assembleChunks(messages: MirrorMessage[]): string {
  const first = messages[0];
  if (!first) throw new Error("no message");
  const total = first.chunk_info?.total ?? 1;
  const parts = messages.slice(0, total);
  const id = JSON.stringify(first.chunk_info?.initial_transaction_id ?? null);
  if (parts.length !== total || parts.some((m, i) => (m.chunk_info?.number ?? 1) !== i + 1 || JSON.stringify(m.chunk_info?.initial_transaction_id ?? null) !== id))
    throw new Error("incomplete or interleaved chunks");
  return Buffer.concat(parts.map((m) => Buffer.from(m.message, "base64"))).toString("utf8");
}

export function parseHcsUri(uri: string): { topicId: string; seq: number } | null {
  const m = /^hcs:\/\/(\d+\.\d+\.\d+)\/(\d+)$/.exec(uri);
  return m ? { topicId: m[1]!, seq: Number(m[2]) } : null;
}

export async function readDocument(uri: string, mirror = MIRROR): Promise<string> {
  const p = parseHcsUri(uri);
  if (!p) throw new Error(`not an hcs:// uri: ${uri}`);
  const res = await fetch(`${mirror}/api/v1/topics/${p.topicId}/messages?sequencenumber=gte:${p.seq}&limit=20&order=asc`);
  const page = (await res.json()) as { messages?: MirrorMessage[] };
  return assembleChunks(page.messages ?? []);
}

/** Fetches a document by URI: hcs:// from the mirror node, https:// over HTTP. */
export async function fetchDocument(uri: string): Promise<string> {
  if (uri.startsWith("hcs://")) return readDocument(uri);
  const res = await fetch(uri);
  if (!res.ok) throw new Error(`${uri}: HTTP ${res.status}`);
  return res.text();
}
