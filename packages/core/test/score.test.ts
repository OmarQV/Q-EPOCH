import { describe, expect, it } from "vitest";
import { moneyPenalty, readinessScore, type ScoreSignals } from "../src/score.ts";

const none: ScoreSignals = {
  keyExposed: false,
  exposedUsd: 0,
  pqTls: false,
  qReady: false,
  epoch: 1,
  rotationValid: false,
  gateActive: false,
};

describe("Readiness Score", () => {
  it("gives 100 to a fully prepared agent", () => {
    expect(readinessScore({ ...none, pqTls: true, qReady: true, epoch: 2, rotationValid: true, gateActive: true }).score).toBe(100);
  });

  it("scores today's typical x402 agent low: PQ TLS but an exposed classical payout key", () => {
    const r = readinessScore({ ...none, keyExposed: true, exposedUsd: 120, pqTls: true });
    expect(r.score).toBe(0); // 35 − 35 − 10 + 10
    expect(r.breakdown).toEqual({ base: 35, keyExposed: -35, moneyAtRisk: -10, pqTls: 10 });
  });

  it("clamps to 0 and caps the money penalty at −20", () => {
    expect(moneyPenalty(0)).toBe(0);
    expect(moneyPenalty(9)).toBe(-5);
    expect(moneyPenalty(999)).toBe(-15);
    expect(moneyPenalty(5_000_000)).toBe(-20);
    expect(readinessScore({ ...none, keyExposed: true, exposedUsd: 1e6 }).score).toBe(0);
  });

  it("only rewards rotation when it is on a Q-READY epoch ≥ 2 with a valid statement", () => {
    const qr = { ...none, qReady: true };
    expect(readinessScore({ ...qr, epoch: 1, rotationValid: true }).score).toBe(65);
    expect(readinessScore({ ...qr, epoch: 2, rotationValid: false }).score).toBe(65);
    expect(readinessScore({ ...qr, epoch: 2, rotationValid: true }).score).toBe(80);
    expect(readinessScore({ ...none, epoch: 2, rotationValid: true }).score).toBe(35);
  });

  it("an unexposed classical wallet with no PQ steps sits at the base", () => {
    expect(readinessScore(none).score).toBe(35);
  });
});
