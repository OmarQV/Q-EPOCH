// Pays for one RADAR scan over x402 (HBAR on Hedera testnet) and prints the signed report.
// Other teams: set PAYER_HEDERA_ACCOUNT_ID and PAYER_HEDERA_PRIVATE_KEY (ECDSA hex) in your shell.
//   pnpm pay-scan "https://<radar-host>/api/scan?name=<your-agent>.eth"
import { PrivateKey } from "@hiero-ledger/sdk";
import { decodePaymentResponseHeader, wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { createClientHederaSigner } from "@x402/hedera";
import { ExactHederaScheme } from "@x402/hedera/exact/client";
import { existsSync } from "node:fs";
import { loadEnv } from "./env.ts";

const local = existsSync(new URL("../../../.env", import.meta.url)) ? loadEnv() : {};
const account = process.env.PAYER_HEDERA_ACCOUNT_ID ?? local.BUYER_HEDERA_ACCOUNT_ID;
const keyHex = process.env.PAYER_HEDERA_PRIVATE_KEY ?? local.BUYER_HEDERA_PRIVATE_KEY;
if (!account || !keyHex) throw new Error("set PAYER_HEDERA_ACCOUNT_ID and PAYER_HEDERA_PRIVATE_KEY");
const url = process.argv[2] ?? "http://localhost:3402/api/scan?name=radar.qepoch.eth";

const signer = createClientHederaSigner(account, PrivateKey.fromStringECDSA(keyHex.replace(/^0x/, "")), { network: "hedera:testnet" });
const pay = wrapFetchWithPayment(fetch, new x402Client().register("hedera:testnet", new ExactHederaScheme(signer)));

const res = await pay(url);
const receipt = res.headers.get("payment-response");
console.log(`HTTP ${res.status}`);
if (receipt) console.log("settlement:", decodePaymentResponseHeader(receipt));
console.log(JSON.stringify(await res.json(), (_, v) => (typeof v === "string" && v.length > 120 ? v.slice(0, 60) + "…" : v), 2));
