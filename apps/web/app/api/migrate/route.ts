// POST /api/migrate — publishes a browser-signed Epoch Rotation Statement (classical epoch 1 → ML-DSA epoch 2).
// The visitor's wallet signed with its old key and the new ML-DSA key signed in the browser; we re-verify both,
// then RADAR pays the HCS fees to publish the new public key and the rotation document. Nothing is set on ENS:
// the name's owner adds the returned text records to become Q-READY.
import { NextResponse, type NextRequest } from "next/server";
import { encodeRotationDocument, publishDocument, toTextRecords, verifyRotation, type RotationDocument, type SignedRotation } from "@qepoch/core";
import { hexToBytes, isAddress, type Hex } from "viem";
import { hederaClient } from "../../../lib/radar";

export const runtime = "nodejs";
export const maxDuration = 60;

const FRESH_SECONDS = 600;

export async function POST(req: NextRequest) {
  const topic = process.env.HCS_KEYS_TOPIC_ID;
  if (!topic) return NextResponse.json({ error: "migration publishing is not configured on this deployment" }, { status: 503 });
  let body: { rotation: SignedRotation; oldAddress: string; newPublicKey: Hex };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }
  const { rotation, oldAddress, newPublicKey } = body ?? {};
  const s = rotation?.statement;
  if (!s || !isAddress(oldAddress ?? "") || !/^0x[0-9a-fA-F]+$/.test(newPublicKey ?? "")) return NextResponse.json({ error: "missing rotation, oldAddress or newPublicKey" }, { status: 400 });
  // shortcut: anyone may publish a fresh epoch-1 rotation (fees ~$0.001); add a per-address rate limit if abused.
  if (s.epochOld !== 1) return NextResponse.json({ error: "the in-browser flow migrates classical (epoch 1) agents only" }, { status: 400 });
  if (Math.abs(Date.now() / 1000 - s.timestamp) > FRESH_SECONDS) return NextResponse.json({ error: "statement is stale, sign again" }, { status: 400 });
  if (typeof s.agent !== "string" || s.agent.length > 255 || !isAddress(s.payoutNew)) return NextResponse.json({ error: "invalid agent or payout" }, { status: 400 });

  const key = hexToBytes(newPublicKey);
  const check = await verifyRotation(rotation, { address: oldAddress as `0x${string}` }, key);
  if (!check.ok) return NextResponse.json({ error: `rotation does not verify: ${check.reason}` }, { status: 400 });

  try {
    const client = hederaClient();
    const newPqPubkeyUri = await publishDocument(client, topic, newPublicKey.slice(2).toLowerCase());
    const doc: RotationDocument = { v: 1, rotation, oldAddress: oldAddress as `0x${string}`, newPqPubkeyUri };
    const rotationUri = await publishDocument(client, topic, encodeRotationDocument(doc));
    const records = toTextRecords({ alg: s.alg, pubkeyHash: s.pubkeyHashNew, pubkeyUri: newPqPubkeyUri, epoch: s.epochNew, rotationUri });
    return NextResponse.json({ topic, newPqPubkeyUri, rotationUri, records, payoutNew: s.payoutNew });
  } catch (e) {
    return NextResponse.json({ error: `publish failed: ${(e as Error).message}` }, { status: 502 });
  }
}
