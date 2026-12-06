// Writes data/census-summary.json from the committed Dec 5 snapshot: `pnpm census`.
// To re-run the full network census, see research/census-2026-12-05/RESULTS.md.
import { mkdirSync, writeFileSync } from "node:fs";
import { summarizeCensus } from "../src/census.ts";
import { loadDec5Snapshot } from "../src/census-snapshot.ts";

const summary = summarizeCensus(loadDec5Snapshot());
const out = new URL("../../../data/", import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("census-summary.json", out), JSON.stringify(summary, null, 2) + "\n");
console.log(
  `snapshot ${summary.snapshot}: ${summary.wallets} wallets, ${summary.exposedPct}% exposed, ` +
    `${summary.classicalPct}% classical, ${summary.evm.usdcExposedPct}% of EVM USDC exposed, ${summary.tls.pqPct}% PQ TLS`,
);
