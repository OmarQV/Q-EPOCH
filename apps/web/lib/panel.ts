// Data for the public panel. Everything is read live (ENS, Base, HCS, the GATE account) except the
// census, which is the dated Dec 5 snapshot. Each block fails on its own so one slow source never blanks the page.
import { isAddress, keccak256, parseAbi, toBytes, toFunctionSelector, type Address } from "viem";
import {
  GATE_AGENT_ROLE,
  GATE_PAY_SIGNATURE,
  fetchDocument,
  parseRotationDocument,
  profitAndLoss,
  readBooks,
  readQReady,
  scanAgent,
  type ScanReport,
} from "@qepoch/core";
import census from "../../../data/census-summary.json";
import { scanDeps } from "./radar";

export { census };

export const parent = () => process.env.ENS_PARENT || "qepoch.eth";
export const demoNames = () => (process.env.DEMO_AGENTS || "alice,bob,radar").split(",").map((l) => `${l.trim()}.${parent()}`);
export const payerName = () => `${process.env.GATE_PAYER || "alice"}.${parent()}`; // the agent whose spending GATE governs

export interface AgentRow {
  name: string;
  report: ScanReport | null;
}

export async function demoAgents(): Promise<AgentRow[]> {
  const deps = scanDeps();
  return Promise.all(demoNames().map(async (name) => ({ name, report: await scanAgent({ name }, deps).catch(() => null) })));
}

/** Free preview: the score and its signals. The signed report is what x402 sells. */
export function parseTarget(q: string): { name?: string; address?: Address } | null {
  const v = q.trim();
  if (isAddress(v)) return { address: v };
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.eth$/i.test(v)) return { name: v.toLowerCase() };
  return null;
}

export async function books() {
  const topic = process.env.HCS_TOPIC_ID;
  if (!topic) return null;
  const entries = await readBooks(topic).catch(() => null);
  if (!entries) return null;
  const own = (process.env.OWN_HEDERA_ACCOUNTS || "").split(",").map((s) => s.trim()).filter(Boolean); // our test buyers
  return { topic, all: profitAndLoss(entries), thirdParty: profitAndLoss(entries, own), own };
}

const gateAbi = parseAbi([
  "function owner() view returns (address)",
  "function getFunctionWhitelistTargets(bytes4 functionSelector) view returns (address[])",
  "function hasRole(bytes32 roleHash, address wallet) view returns (bool)",
]);

async function readGate(account: Address) {
  const client = scanDeps().ens; // Sepolia
  const owner = await client.readContract({ address: account, abi: gateAbi, functionName: "owner" });
  // permissioned view: an eth_call "from" the owner needs no key
  const whitelist = await client.readContract({ address: account, abi: gateAbi, functionName: "getFunctionWhitelistTargets", args: [toFunctionSelector(GATE_PAY_SIGNATURE)], account: owner });
  return { client, owner, whitelist };
}

export async function gate(agents: AgentRow[]) {
  const account = process.env.BLOX_ACCOUNT_ADDRESS as Address | undefined;
  if (!account) return null;
  try {
    const { owner, whitelist } = await readGate(account);
    const byAddr = new Map(agents.filter((a) => a.report?.address).map((a) => [a.report!.address!.toLowerCase(), a.name]));
    return { account, owner, whitelist: whitelist.map((t) => ({ address: t, name: byAddr.get(t.toLowerCase()) ?? null })) };
  } catch {
    return { account, owner: null, whitelist: [] };
  }
}

export type Verdict = "allowed" | "TargetNotWhitelisted" | "SignerNotAuthorized";

/**
 * The GATE decision for "payer signs with <key>, pays <to>", read from the account's live state:
 * the same two checks the contract runs (signer role, payee whitelist). Keys and payees come from ENS:
 * the current key is the ENS addr, the retired key is the old address in the latest rotation document.
 */
export async function gateCheck(signer: "current" | "retired", toName: string) {
  const account = process.env.BLOX_ACCOUNT_ADDRESS as Address | undefined;
  if (!account) throw new Error("GATE account not configured");
  const { client, whitelist } = await readGate(account);
  const payer = payerName();
  let signerAddress: Address | null;
  if (signer === "current") signerAddress = await client.getEnsAddress({ name: payer });
  else {
    const rec = await readQReady(client, payer);
    const doc = rec?.rotationUri ? parseRotationDocument(await fetchDocument(rec.rotationUri)) : null;
    signerAddress = doc?.oldAddress ?? null;
  }
  if (!signerAddress) throw new Error(`no ${signer} key found for ${payer}`);
  const toAddress = await client.getEnsAddress({ name: toName });
  if (!toAddress) throw new Error(`${toName} has no address`);
  const [hasRole, toRecord] = await Promise.all([
    client.readContract({ address: account, abi: gateAbi, functionName: "hasRole", args: [keccak256(toBytes(GATE_AGENT_ROLE)), signerAddress] }),
    readQReady(client, toName),
  ]);
  const whitelisted = whitelist.some((w) => w.toLowerCase() === toAddress.toLowerCase());
  // shortcut: when both checks fail this reports the signer first; the contract order for that case is not verified
  const verdict: Verdict = !hasRole ? "SignerNotAuthorized" : !whitelisted ? "TargetNotWhitelisted" : "allowed";
  return { account, payer, signer, signerAddress, to: toName, toAddress, toQReady: !!toRecord, hasRole, whitelisted, verdict };
}

export const hbar = (tinybars: bigint) => (Number(tinybars) / 1e8).toLocaleString("en-US", { maximumFractionDigits: 2 });
export const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
