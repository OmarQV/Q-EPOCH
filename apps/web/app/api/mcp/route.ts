// MCP server (Streamable HTTP, stateless JSON responses) so any agent can ask RADAR and the GATE directly:
//   claude mcp add --transport http qepoch https://<host>/api/mcp
// Tools are read-only and free; the ML-DSA-signed report stays the paid x402 product at /api/scan.
import { NextResponse, type NextRequest } from "next/server";
import { scanAgent } from "@qepoch/core";
import { census, demoNames, gateCheck, parseTarget } from "../../../lib/panel";
import { scanDeps } from "../../../lib/radar";

export const runtime = "nodejs";
export const maxDuration = 60;

const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const TOOLS = [
  {
    name: "scan_agent",
    description: "Post-quantum readiness of an AI agent (0-100 score + signals) by ENS name or 0x address. Free preview of RADAR's scan.",
    inputSchema: { type: "object", properties: { target: { type: "string", description: "ENS name (name.eth) or 0x address" } }, required: ["target"] },
    annotations: { readOnlyHint: true },
  },
  {
    name: "gate_check",
    description: "Would the Q-EPOCH GATE (a Bloxchain governed account on Sepolia) let its agent pay this payee? Reads the live signer role and payee whitelist.",
    inputSchema: {
      type: "object",
      properties: { to: { type: "string", description: "Payee ENS name (one of the demo agents)" }, signer: { type: "string", enum: ["current", "retired"], description: "Which payer key signs" } },
      required: ["to"],
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: "census",
    description: "Dated snapshot of the x402 Bazaar census: how many agent payout wallets are exposed to quantum attacks.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
  },
];

async function callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  if (name === "scan_agent") {
    const target = parseTarget(String(args.target ?? ""));
    if (!target) throw new Error("target must be an ENS name (name.eth) or a 0x address");
    const r = await scanAgent(target, scanDeps());
    return { target, address: r.address, score: r.score, breakdown: r.breakdown, signals: r.signals, scannedAt: r.scannedAt, signedReport: "/api/scan (1 HBAR over x402)" };
  }
  if (name === "gate_check") {
    const to = String(args.to ?? "");
    if (!demoNames().includes(to)) throw new Error(`to must be one of: ${demoNames().join(", ")}`);
    return gateCheck(args.signer === "retired" ? "retired" : "current", to);
  }
  if (name === "census") return census;
  throw new Error(`unknown tool ${name}`);
}

type Rpc = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };
const reply = (id: Rpc["id"], body: { result: unknown } | { error: { code: number; message: string } }) => NextResponse.json({ jsonrpc: "2.0", id, ...body });

export async function POST(req: NextRequest) {
  let msg: Rpc;
  try {
    msg = await req.json();
  } catch {
    return reply(null, { error: { code: -32700, message: "parse error" } });
  }
  if (Array.isArray(msg) || msg?.jsonrpc !== "2.0" || typeof msg.method !== "string") return reply(null, { error: { code: -32600, message: "invalid request" } });
  if (msg.id === undefined) return new NextResponse(null, { status: 202 }); // notification

  switch (msg.method) {
    case "initialize": {
      const asked = String(msg.params?.protocolVersion ?? "");
      return reply(msg.id, {
        result: {
          protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
          capabilities: { tools: {} },
          serverInfo: { name: "q-epoch", version: "0.1.0" },
          instructions: "Q-EPOCH: post-quantum readiness for AI agents. Use scan_agent before paying an agent; gate_check shows the on-chain GATE decision.",
        },
      });
    }
    case "ping":
      return reply(msg.id, { result: {} });
    case "tools/list":
      return reply(msg.id, { result: { tools: TOOLS } });
    case "tools/call": {
      const p = msg.params ?? {};
      try {
        const out = await callTool(String(p.name), (p.arguments as Record<string, unknown>) ?? {});
        return reply(msg.id, { result: { content: [{ type: "text", text: JSON.stringify(out, (_, v) => (typeof v === "bigint" ? v.toString() : v), 2) }], structuredContent: out } });
      } catch (e) {
        return reply(msg.id, { result: { content: [{ type: "text", text: (e as Error).message }], isError: true } });
      }
    }
    default:
      return reply(msg.id, { error: { code: -32601, message: `method not found: ${msg.method}` } });
  }
}

export function GET() {
  return new NextResponse("Q-EPOCH MCP server: POST JSON-RPC here (Streamable HTTP).", { status: 405, headers: { allow: "POST" } });
}
