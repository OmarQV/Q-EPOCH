// GET /api/gate-check?signer=current|retired&to=<label> — what the GATE account would decide, from its live state.
import { NextResponse, type NextRequest } from "next/server";
import { demoNames, gateCheck } from "../../../lib/panel";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const signer = q.get("signer") === "retired" ? "retired" : "current";
  const to = q.get("to") ?? "";
  if (!demoNames().includes(to)) return NextResponse.json({ error: "unknown payee" }, { status: 400 });
  try {
    return NextResponse.json(await gateCheck(signer, to));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
