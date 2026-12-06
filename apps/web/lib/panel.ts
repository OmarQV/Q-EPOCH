// Data for the public panel. Everything is read live (ENS, Base, HCS, the GATE account) except the
// census, which is the dated Dec 5 snapshot. Each block fails on its own so one slow source never blanks the page.
import { parseAbi, toFunctionSelector, type Address } from "viem";
import { GATE_PAY_SIGNATURE, profitAndLoss, readBooks, scanAgent, type ScanReport } from "@qepoch/core";
import census from "../../../data/census-summary.json";
import { scanDeps } from "./radar";

export { census };

const parent = () => process.env.ENS_PARENT || "qepoch.eth";
export const demoNames = () => (process.env.DEMO_AGENTS || "alice,bob,radar").split(",").map((l) => `${l.trim()}.${parent()}`);

export interface AgentRow {
  name: string;
  report: ScanReport | null;
}

export async function demoAgents(): Promise<AgentRow[]> {
  const deps = scanDeps();
  return Promise.all(demoNames().map(async (name) => ({ name, report: await scanAgent({ name }, deps).catch(() => null) })));
}

export async function books() {
  const topic = process.env.HCS_TOPIC_ID;
  if (!topic) return null;
  const entries = await readBooks(topic).catch(() => null);
  if (!entries) return null;
  const own = (process.env.OWN_HEDERA_ACCOUNTS || "").split(",").map((s) => s.trim()).filter(Boolean); // our test buyers
  return { topic, all: profitAndLoss(entries), thirdParty: profitAndLoss(entries, own), own, recent: entries.slice(-5).reverse() };
}

const gateAbi = parseAbi([
  "function owner() view returns (address)",
  "function getFunctionWhitelistTargets(bytes4 functionSelector) view returns (address[])",
  "function hasRole(bytes32 roleHash, address wallet) view returns (bool)",
]);

export async function gate(agents: AgentRow[]) {
  const account = process.env.BLOX_ACCOUNT_ADDRESS as Address | undefined;
  if (!account) return null;
  const client = scanDeps().ens; // Sepolia
  try {
    const owner = await client.readContract({ address: account, abi: gateAbi, functionName: "owner" });
    // permissioned view: an eth_call "from" the owner needs no key
    const targets = await client.readContract({ address: account, abi: gateAbi, functionName: "getFunctionWhitelistTargets", args: [toFunctionSelector(GATE_PAY_SIGNATURE)], account: owner });
    const byAddr = new Map(agents.filter((a) => a.report?.address).map((a) => [a.report!.address!.toLowerCase(), a.name]));
    return { account, owner, whitelist: targets.map((t) => ({ address: t, name: byAddr.get(t.toLowerCase()) ?? null })) };
  } catch {
    return { account, owner: null, whitelist: [] };
  }
}

export const hbar = (tinybars: bigint) => (Number(tinybars) / 1e8).toLocaleString("en-US", { maximumFractionDigits: 2 });
export const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
