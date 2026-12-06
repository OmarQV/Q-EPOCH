// Loads the Dec 5 2026 snapshot produced by research/census-2026-12-05 into a CensusInput.
import { readFileSync } from "node:fs";
import type { CensusInput } from "./census.js";

const dir = new URL("../../../research/census-2026-12-05/results/", import.meta.url);

export function loadDec5Snapshot(): CensusInput {
  const wallets = JSON.parse(readFileSync(new URL("wallet_exposure.json", dir), "utf8"));
  const tls = JSON.parse(readFileSync(new URL("tls_pq.json", dir), "utf8"));
  return {
    snapshot: "2026-12-05",
    evm: wallets.res,
    // From research/census-2026-12-05/RESULTS.md (payTo counts in the catalog snapshot).
    ed25519: { solana: 354, algorand: 16, stellar: 8, hedera: 1 },
    tls,
  };
}
