import { describe, expect, it } from "vitest";
import { summarizeCensus, walletKind } from "../src/census.ts";
import { loadDec5Snapshot } from "../src/census-snapshot.ts";

describe("walletKind", () => {
  it("treats empty code and EIP-7702 delegations as EOAs", () => {
    expect(walletKind("0x")).toBe("eoa");
    expect(walletKind(undefined)).toBe("eoa");
    expect(walletKind("0xef0100aabbccddeeff00112233445566778899aabbcc")).toBe("eoa");
    expect(walletKind("0x6080604052")).toBe("contract");
  });
});

describe("Dec 5 census summary", () => {
  const s = summarizeCensus(loadDec5Snapshot());

  it("reproduces the headline numbers in the README", () => {
    expect(s.wallets).toBe(2517);
    expect(s.exposedWallets).toBe(1177);
    expect(s.exposedPct).toBe(46.8);
    expect(s.classicalWallets).toBe(2386);
    expect(s.classicalPct).toBe(94.8);
    expect(s.evm.usdcExposedPct).toBe(69.3);
    expect(s.evm.exposedEoaPct).toBe(39.8);
    expect(s.tls.pqPct).toBe(91.4);
    expect(s.tls.hosts).toBe(2777);
  });
});
