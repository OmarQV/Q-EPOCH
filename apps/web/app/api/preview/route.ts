// GET /api/preview?q=<ens or 0x…> — free readiness preview (score + signals). The ML-DSA-signed report is
// the paid product at /api/scan (x402).
import { NextResponse, type NextRequest } from "next/server";
import { scanAgent } from "@qepoch/core";
import { parseTarget } from "../../../lib/panel";
import { scanDeps } from "../../../lib/radar";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const target = parseTarget(req.nextUrl.searchParams.get("q") ?? "");
  if (!target) return NextResponse.json({ error: "enter an ENS name (name.eth) or a 0x address" }, { status: 400 });
  try {
    const r = await scanAgent(target, scanDeps());
    return NextResponse.json({ target, address: r.address, score: r.score, breakdown: r.breakdown, signals: r.signals, scannedAt: r.scannedAt });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
