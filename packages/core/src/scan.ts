// RADAR scan: one agent (ENS name and/or address, optional endpoint URL) → signals → score,
// returned as a report signed by RADAR's ML-DSA-65 key (what buyers pay for via x402).
import { keccak256, type Address, type Hex, type PublicClient } from "viem";
import { probePqTls, scanEvmWallet, type TlsResult } from "./census.ts";
import { matchesPublishedKey, readQReady } from "./ens.ts";
import { fetchDocument } from "./hcs.ts";
import { parseRotationDocument, verifyRotationDocument } from "./migrate.ts";
import { pqSign, pqVerify, type PqKeys } from "./pq.ts";
import { readinessScore, type ScoreSignals } from "./score.ts";

export interface ScanTarget {
  name?: string; // ENS name (resolved on the ENS client's chain)
  address?: Address; // payout wallet (checked on the payout client's chain)
  url?: string; // agent endpoint, for the PQ TLS check
}

export interface ScanDeps {
  ens: PublicClient; // chain where the ENS name lives (Sepolia for the demo agents)
  payout: PublicClient; // chain where the payout wallet is checked (Base for x402 agents)
  usdc?: Address; // USDC on the payout chain
  probeTls?: (host: string) => Promise<TlsResult>;
  fetchText?: (uri: string) => Promise<string>; // documents behind pq.pubkey.uri / pq.rotation (hcs:// or https://)
  gateActive?: (address: Address) => Promise<boolean>; // the key signs through a GATE account (see gateMembership)
}

export interface ScanReport {
  v: 1;
  scanner: string;
  target: ScanTarget;
  address: Address | null;
  chainId: number;
  signals: ScoreSignals & { pqKeyVerified: boolean };
  score: number;
  breakdown: Record<string, number>;
  scannedAt: string;
}


export async function scanAgent(target: ScanTarget, deps: ScanDeps, scanner = "radar.qepoch.eth"): Promise<ScanReport> {
  const address = target.address ?? (target.name ? await deps.ens.getEnsAddress({ name: target.name }).catch(() => null) : null) ?? null;
  const wallet = address ? await scanEvmWallet(deps.payout, address, deps.usdc) : null;
  const record = target.name ? await readQReady(deps.ens, target.name) : null;
  const fetchText = deps.fetchText ?? fetchDocument;
  const fetchKey = async (uri: string) => Uint8Array.from(Buffer.from((await fetchText(uri)).trim(), "hex"));
  let pqKeyVerified = false;
  if (record?.pubkeyUri) pqKeyVerified = await fetchKey(record.pubkeyUri).then((k) => matchesPublishedKey(record, k), () => false);
  // The latest rotation must verify AND be the one that installed the key and epoch ENS now publishes.
  let rotationValid = false;
  if (record?.rotationUri && pqKeyVerified) {
    const doc = await fetchText(record.rotationUri).then(parseRotationDocument, () => null);
    const s = doc?.rotation.statement;
    rotationValid =
      !!doc && s?.pubkeyHashNew.toLowerCase() === record.pubkeyHash && s.epochNew === record.epoch && (await verifyRotationDocument(doc, fetchKey)).ok;
  }
  const pqTls = target.url ? (await (deps.probeTls ?? probePqTls)(new URL(target.url).hostname)) === "pq" : false;

  const signals = {
    keyExposed: wallet?.exposed ?? false,
    exposedUsd: wallet?.exposed ? wallet.usdc : 0,
    pqTls,
    qReady: !!record && pqKeyVerified,
    epoch: record?.epoch ?? 1,
    rotationValid,
    gateActive: address && deps.gateActive ? await deps.gateActive(address).catch(() => false) : false,
    pqKeyVerified,
  };
  const { score, breakdown } = readinessScore(signals);
  return { v: 1, scanner, target, address, chainId: deps.payout.chain?.id ?? 0, signals, score, breakdown, scannedAt: new Date().toISOString() };
}

export interface SignedReport {
  report: ScanReport;
  hash: Hex; // keccak256 of the report JSON, recorded in RADAR's HCS books
  signature: Hex; // ML-DSA-65 by RADAR over the same bytes
}

const reportBytes = (r: ScanReport) => new TextEncoder().encode(JSON.stringify(r));

export function signReport(report: ScanReport, radar: PqKeys): SignedReport {
  const bytes = reportBytes(report);
  return { report, hash: keccak256(bytes), signature: pqSign(bytes, radar.secretKey) };
}

export function verifyReport(s: SignedReport, radarPublicKey: Uint8Array): boolean {
  const bytes = reportBytes(s.report);
  return keccak256(bytes) === s.hash && pqVerify(s.signature, bytes, radarPublicKey);
}
