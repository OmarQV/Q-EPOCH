// RADAR's public books on Hedera Consensus Service: one message per revenue or cost.
// Anyone can rebuild the P&L from the mirror node; only RADAR's key can write to the topic.
import { Client, TopicMessageSubmitTransaction } from "@hiero-ledger/sdk";

export interface BookEntry {
  v: 1;
  kind: "revenue" | "cost";
  tinybars: string; // HBAR amount in tinybars (1 HBAR = 1e8), as a string to stay exact
  counterparty: string; // Hedera account that paid us / that we paid
  ref: string; // Hedera transaction id of the payment
  report?: string; // keccak256 of the scan report sold (revenue) or bought input (cost)
  ts: number; // unix seconds
}

export function encodeEntry(e: BookEntry): string {
  return JSON.stringify(e);
}

export function parseEntry(text: string): BookEntry | null {
  try {
    const e = JSON.parse(text);
    const ok =
      e?.v === 1 &&
      (e.kind === "revenue" || e.kind === "cost") &&
      /^\d+$/.test(e.tinybars) &&
      typeof e.counterparty === "string" &&
      typeof e.ref === "string" &&
      Number.isInteger(e.ts);
    return ok ? (e as BookEntry) : null;
  } catch {
    return null;
  }
}

export interface ProfitAndLoss {
  revenue: bigint;
  cost: bigint;
  margin: bigint;
  entries: number;
  payers: string[]; // distinct accounts that paid RADAR
}

/** `own` = our own accounts: their payments are not counted as revenue (Hedera judges third-party income). */
export function profitAndLoss(entries: BookEntry[], own: string[] = []): ProfitAndLoss {
  let revenue = 0n;
  let cost = 0n;
  const payers = new Set<string>();
  for (const e of entries) {
    if (e.kind === "cost") cost += BigInt(e.tinybars);
    else if (!own.includes(e.counterparty)) {
      revenue += BigInt(e.tinybars);
      payers.add(e.counterparty);
    }
  }
  return { revenue, cost, margin: revenue - cost, entries: entries.length, payers: [...payers] };
}

export async function submitEntry(client: Client, topicId: string, e: BookEntry): Promise<string> {
  const tx = await new TopicMessageSubmitTransaction().setTopicId(topicId).setMessage(encodeEntry(e)).execute(client);
  await tx.getReceipt(client);
  return tx.transactionId.toString();
}

/** Reads every entry from the mirror node (malformed messages are ignored). */
export async function readBooks(topicId: string, mirror = "https://testnet.mirrornode.hedera.com"): Promise<BookEntry[]> {
  const out: BookEntry[] = [];
  let next: string | null = `/api/v1/topics/${topicId}/messages?limit=100&order=asc`;
  while (next) {
    const page = (await (await fetch(mirror + next)).json()) as { messages?: { message: string }[]; links?: { next: string | null } };
    for (const m of page.messages ?? []) {
      const e = parseEntry(Buffer.from(m.message, "base64").toString("utf8"));
      if (e) out.push(e);
    }
    next = page.links?.next ?? null;
  }
  return out;
}
