// Server-side RADAR wiring: Hedera operator, HCS books, ML-DSA signing key and chain clients.
import { AccountId, Client, PrivateKey } from "@hiero-ledger/sdk";
import { createPublicClient, http, type Address, type PublicClient } from "viem";
import { base, sepolia } from "viem/chains";
import { findRotationUri, gateMembership, generatePqKeys, submitEntry, type BookEntry, type PqKeys, type ScanDeps } from "@qepoch/core";

function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`missing env ${name}`);
  return v;
}
const hex = (v: string) => (v.startsWith("0x") ? v.slice(2) : v);

export const radarAccount = () => need("HEDERA_ACCOUNT_ID");
export const topicId = () => need("HCS_TOPIC_ID");
/** Scan price in HBAR (SCAN_PRICE), converted to tinybars. */
export const priceTinybars = () => BigInt(Math.round(Number(process.env.SCAN_PRICE || "1") * 1e8)).toString();

let hedera: Client | undefined;
export function hederaClient(): Client {
  hedera ??= Client.forTestnet().setOperator(AccountId.fromString(radarAccount()), PrivateKey.fromStringECDSA(hex(need("HEDERA_PRIVATE_KEY"))));
  return hedera;
}

export async function recordEntry(e: Omit<BookEntry, "v" | "ts">): Promise<string> {
  return submitEntry(hederaClient(), topicId(), { v: 1, ts: Math.floor(Date.now() / 1000), ...e });
}

let radarKeys: PqKeys | undefined;
export function radarPq(): PqKeys {
  radarKeys ??= generatePqKeys(Uint8Array.from(Buffer.from(hex(need("RADAR_MLDSA_SEED")), "hex")));
  return radarKeys;
}

export function scanDeps(): ScanDeps {
  const ens = createPublicClient({ chain: sepolia, transport: http(process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com") }) as PublicClient;
  const gate = process.env.BLOX_ACCOUNT_ADDRESS as Address | undefined; // GATE account on Sepolia (pnpm gate setup)
  return {
    ens,
    gateActive: gate ? gateMembership(ens, gate) : undefined,
    findRotation: process.env.HCS_KEYS_TOPIC_ID ? (a) => findRotationUri(process.env.HCS_KEYS_TOPIC_ID!, a) : undefined,
    payout: createPublicClient({ chain: base, transport: http(process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com") }) as PublicClient,
    usdc: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913",
  };
}
