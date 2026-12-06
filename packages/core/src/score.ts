// P3 · Readiness Score: a public 0–100 formula anyone can recompute from public signals.
// Base 35; a fully prepared agent with no exposed key reaches exactly 100.

export interface ScoreSignals {
  keyExposed: boolean; // EVM: nonce > 0. Solana/Stellar/Algorand/Hedera Ed25519: always
  exposedUsd: number; // stablecoin/native value held by the exposed key
  pqTls: boolean; // server negotiates X25519MLKEM768
  qReady: boolean; // ENS pq.alg + pq.pubkey published and verified against pq.pubkey.uri
  epoch: number; // ENS pq.epoch (1 = never rotated)
  rotationValid: boolean; // latest Epoch Rotation Statement verifies
  gateActive: boolean; // agent's account only pays Q-READY counterparties
}

export const SCORE_BASE = 35;
export const SCORE_WEIGHTS = {
  keyExposed: -35,
  maxMoneyPenalty: -20,
  pqTls: 10,
  qReady: 30,
  rotated: 15,
  gateActive: 10,
} as const;

/** −5 points per order of magnitude at risk: $10 → −5, $100 → −10, $1k → −15, ≥$10k → −20. */
export function moneyPenalty(usd: number): number {
  if (!(usd > 0)) return 0;
  return -Math.min(20, Math.round(5 * Math.log10(1 + usd)));
}

export interface ScoreResult {
  score: number;
  breakdown: Record<string, number>; // signal → points it contributed
}

export function readinessScore(s: ScoreSignals): ScoreResult {
  const w = SCORE_WEIGHTS;
  const breakdown: Record<string, number> = { base: SCORE_BASE };
  if (s.keyExposed) {
    breakdown.keyExposed = w.keyExposed;
    breakdown.moneyAtRisk = moneyPenalty(s.exposedUsd);
  }
  if (s.pqTls) breakdown.pqTls = w.pqTls;
  if (s.qReady) breakdown.qReady = w.qReady;
  if (s.qReady && s.epoch >= 2 && s.rotationValid) breakdown.rotated = w.rotated;
  if (s.gateActive) breakdown.gateActive = w.gateActive;
  const sum = Object.values(breakdown).reduce((a, b) => a + b, 0);
  return { score: Math.max(0, Math.min(100, sum)), breakdown };
}
