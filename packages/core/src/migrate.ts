// MIGRATE: what happens between a quantum alert and an agent running on its next key epoch.
// Pause → reconcile pending payments (nothing paid twice) → dual-signed rotation → publish.
import type { Address } from "viem";
import { verifyRotation, type RotationCheck, type SignedRotation } from "./rotation.ts";

export interface PaymentOrder {
  id: string; // idempotency key
  to: string;
  amount: string;
}

export type AgentStatus = "active" | "paused";

/** While paused (alert received, rotation in progress) the agent signs no new payments. */
export function assertCanPay(status: AgentStatus): void {
  if (status !== "active") throw new Error("agent paused for key rotation: no new payments");
}

/**
 * Splits pending orders into those already settled on-chain (drop) and those to re-issue
 * with the new key. Duplicate ids are collapsed, so no order is paid twice.
 */
export function reconcile(pending: PaymentOrder[], settledIds: ReadonlySet<string>) {
  const seen = new Set<string>();
  const settled: PaymentOrder[] = [];
  const reissue: PaymentOrder[] = [];
  for (const o of pending) {
    if (seen.has(o.id)) continue;
    seen.add(o.id);
    (settledIds.has(o.id) ? settled : reissue).push(o);
  }
  return { settled, reissue };
}

/** What gets published (on HCS) and linked from ENS `pq.rotation`. */
export interface RotationDocument {
  v: 1;
  rotation: SignedRotation;
  oldAddress: Address; // classical key of the old epoch
  oldPqPubkeyUri?: string; // absent for a classical epoch-1 agent
  newPqPubkeyUri: string;
}

export const encodeRotationDocument = (d: RotationDocument) => JSON.stringify(d);

export function parseRotationDocument(text: string): RotationDocument | null {
  try {
    const d = JSON.parse(text);
    return d?.v === 1 && d.rotation?.statement && typeof d.oldAddress === "string" && typeof d.newPqPubkeyUri === "string" ? d : null;
  } catch {
    return null;
  }
}

/** Verifies the statement against the keys the document points to (each key is fetched by URI). */
export async function verifyRotationDocument(d: RotationDocument, fetchKey: (uri: string) => Promise<Uint8Array>): Promise<RotationCheck> {
  try {
    const newKey = await fetchKey(d.newPqPubkeyUri);
    const oldKey = d.oldPqPubkeyUri ? await fetchKey(d.oldPqPubkeyUri) : undefined;
    return await verifyRotation(d.rotation, { address: d.oldAddress, pqPublicKey: oldKey }, newKey);
  } catch (e) {
    return { ok: false, reason: `cannot fetch keys: ${(e as Error).message}` };
  }
}
