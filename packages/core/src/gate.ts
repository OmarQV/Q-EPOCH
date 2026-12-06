// GATE: on-chain policy for an agent's governed account (Bloxchain BasicAccount).
// Rule 1: the account may pay a counterparty only if its ENS name carries a valid Q-READY record.
// Rule 2: only the agent's current-epoch key may sign payments; older epoch keys lose the role.
// Both are kept in sync from live ENS reads; these helpers compute what to add and remove.
import { getAddress, keccak256, parseAbi, toBytes, type Address, type PublicClient } from "viem";

/** Selector registered on the account for governed payments (payee = call target, amount = value). */
export const GATE_PAY_SIGNATURE = "qepochPay()";
export const GATE_PAY_OPERATION = "QEPOCH_PAY";
export const GATE_AGENT_ROLE = "QEPOCH_AGENT";

export interface Payee {
  name: string;
  address: Address | null; // ENS addr record
  qready: boolean; // a valid Q-READY record (parseQReady succeeded)
}

/** Addresses the account may pay: Q-READY names with an address, deduplicated. */
export function allowedPayees(payees: Payee[]): Address[] {
  const out = new Map<string, Address>();
  for (const p of payees) if (p.qready && p.address) out.set(p.address.toLowerCase(), getAddress(p.address));
  return [...out.values()];
}

/** Set difference against what is on-chain now: what a config batch must add and remove. */
export function syncPlan(want: readonly Address[], have: readonly Address[]) {
  const w = new Set(want.map((a) => a.toLowerCase()));
  const h = new Set(have.map((a) => a.toLowerCase()));
  return {
    add: want.filter((a) => !h.has(a.toLowerCase())),
    remove: have.filter((a) => !w.has(a.toLowerCase())),
  };
}

/** RADAR's `gate` signal: does this key hold the agent role on the GATE account? (public view, no key needed) */
export const gateMembership = (client: PublicClient, account: Address) => (wallet: Address) =>
  client.readContract({
    address: account,
    abi: parseAbi(["function hasRole(bytes32 roleHash, address wallet) view returns (bool)"]),
    functionName: "hasRole",
    args: [keccak256(toBytes(GATE_AGENT_ROLE)), wallet],
  });
