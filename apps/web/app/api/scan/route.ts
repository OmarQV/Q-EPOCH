// GET /api/scan?name=<ens>&address=<0x…>&url=<https://agent> — a RADAR scan sold for HBAR via x402
// (facilitator: Blocky402, network hedera:testnet). Every settled payment is booked on HCS.
import { NextResponse, type NextRequest } from "next/server";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { HBAR_ASSET_ID } from "@x402/hedera";
import { ExactHederaScheme } from "@x402/hedera/exact/server";
import { withX402, x402ResourceServer } from "@x402/next";
import { isAddress, type Address } from "viem";
import { scanAgent, signReport } from "@qepoch/core";
import { priceTinybars, radarAccount, radarPq, recordEntry, scanDeps } from "../../../lib/radar";

export const runtime = "nodejs";

const server = new x402ResourceServer(new HTTPFacilitatorClient({ url: process.env.X402_FACILITATOR_URL || "https://api.testnet.blocky402.com" }))
  .register("hedera:testnet", new ExactHederaScheme())
  .onAfterSettle(async ({ result, requirements }) => {
    // shortcut: the book entry carries the payment, not the report hash; link them once reports are stored (F6)
    await recordEntry({ kind: "revenue", tinybars: requirements.amount, counterparty: result.payer ?? "unknown", ref: result.transaction });
  });

async function handler(req: NextRequest): Promise<NextResponse> {
  const q = req.nextUrl.searchParams;
  const name = q.get("name") ?? undefined;
  const address = q.get("address") ?? undefined;
  const url = q.get("url") ?? undefined;
  if (!name && !address) return NextResponse.json({ error: "pass ?name=<ens> or ?address=<0x…>" }, { status: 400 });
  if (address && !isAddress(address)) return NextResponse.json({ error: "invalid address" }, { status: 400 });
  if (url && !/^https:\/\//.test(url)) return NextResponse.json({ error: "url must be https" }, { status: 400 });
  const report = await scanAgent({ name, address: address as Address | undefined, url }, scanDeps());
  return NextResponse.json(signReport(report, radarPq()));
}

export const GET = withX402(
  handler,
  {
    accepts: { scheme: "exact", network: "hedera:testnet", payTo: radarAccount(), price: { asset: HBAR_ASSET_ID, amount: priceTinybars() } },
    description: "Q-EPOCH RADAR: post-quantum readiness scan of an AI agent (score + ML-DSA-65 signed report)",
    mimeType: "application/json",
  },
  server,
);
