// F4 · MIGRATE an agent to its next key epoch, live on testnets, and measure time-to-rotate (TTR).
//   pnpm migrate [alice]          → dry run: current state and the plan
//   pnpm migrate [alice] --send   → SIMULATED alert → pause → reconcile → dual-signed rotation
//                                   → keys + statement on HCS → funds to a never-spent address → ENS update
// Keys live in .env as <LABEL>_PRIVATE_KEY / <LABEL>_MLDSA_SEED. New keys are staged as <LABEL>_NEXT_*
// before anything is sent (a failed run resumes with them) and promoted at the end.
import { randomBytes } from "node:crypto";
import { AccountId, Client, PrivateKey } from "@hiero-ledger/sdk";
import { createPublicClient, createWalletClient, formatEther, http, parseEther, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { addEnsContracts } from "@ensdomains/ensjs";
import { setRecords } from "@ensdomains/ensjs/wallet/v2";
import { readQReady, toTextRecords } from "../src/ens.ts";
import { publishDocument } from "../src/hcs.ts";
import { assertCanPay, encodeRotationDocument, reconcile, verifyRotationDocument, type RotationDocument } from "../src/migrate.ts";
import { generatePqKeys, pqPubkeyHash, PQ_ALG } from "../src/pq.ts";
import { signRotation } from "../src/rotation.ts";
import { hexSecret, loadEnv, setEnvValue } from "./env.ts";

const SEND = process.argv.includes("--send");
const label = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "alice";
const L = label.toUpperCase();
let env = loadEnv();
const name = `${label}.${env.ENS_PARENT || "qepoch.eth"}`;
const chain = addEnsContracts(sepolia);
const transport = http(env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com");
const pub = createPublicClient({ chain, transport });
const owner = privateKeyToAccount(hexSecret(env, "OWNER_PRIVATE_KEY")); // guardian: holds the resolver roles
const seedKeys = (hex: Hex) => generatePqKeys(Uint8Array.from(Buffer.from(hex.slice(2), "hex")));
const log = (step: string, msg: string) => console.log(`${step.padEnd(10)} ${msg}`);

// ── current state ──────────────────────────────────────────────────────────
const oldAccount = privateKeyToAccount(hexSecret(env, `${L}_PRIVATE_KEY`));
const oldPq = env[`${L}_MLDSA_SEED`] ? seedKeys(hexSecret(env, `${L}_MLDSA_SEED`)) : undefined;
const ensAddr = await pub.getEnsAddress({ name });
const record = await readQReady(pub, name);
const epochOld = record?.epoch ?? 1;
if (ensAddr?.toLowerCase() !== oldAccount.address.toLowerCase())
  throw new Error(`${name} resolves to ${ensAddr}, but ${L}_PRIVATE_KEY is ${oldAccount.address}. Fix .env before migrating.`);
if (record && (!oldPq || pqPubkeyHash(oldPq.publicKey) !== record.pubkeyHash)) throw new Error(`${L}_MLDSA_SEED does not match ${name} pq.pubkey`);
const balance = await pub.getBalance({ address: oldAccount.address });
log("state", `${name} · epoch ${epochOld} · ${record ? "Q-READY" : "classical only"} · payout ${oldAccount.address} · ${formatEther(balance)} ETH`);

if (!SEND) {
  log("plan", `alert (SIMULATED) → pause → reconcile → new ECDSA + ML-DSA keys → statement signed by old ${oldPq ? "(dual)" : "(ECDSA)"} + new key`);
  log("plan", `publish key + statement on HCS ${env.HCS_KEYS_TOPIC_ID || "(run: pnpm hedera:topic keys --send)"} → move funds → ENS epoch ${epochOld + 1}`);
  if (balance === 0n) log("plan", "demo setup first: guardian sends 0.001 ETH to the current payout so there are funds to move");
  process.exit(0);
}
if (!env.HCS_KEYS_TOPIC_ID) throw new Error("HCS_KEYS_TOPIC_ID missing: run pnpm hedera:topic keys --send");

const ownerWallet = createWalletClient({ chain, transport, account: owner });
if (balance === 0n) {
  const hash = await ownerWallet.sendTransaction({ to: oldAccount.address, value: parseEther("0.001") });
  await pub.waitForTransactionReceipt({ hash });
  log("setup", `demo funds: guardian → ${label} 0.001 ETH (not counted in TTR)  https://sepolia.etherscan.io/tx/${hash}`);
}

// ── 1. alert, pause, reconcile ──────────────────────────────────────────────
const t0 = performance.now();
log("1 alert", "SIMULATED quantum alert received → agent paused");
try {
  assertCanPay("paused");
} catch (e) {
  log("", `new payment refused: ${(e as Error).message}`);
}
const pending = [
  { id: "inv-101", to: "bob.qepoch.eth", amount: "1" },
  { id: "inv-102", to: "radar.qepoch.eth", amount: "1" },
  { id: "inv-102", to: "radar.qepoch.eth", amount: "1" }, // retried duplicate
];
const { settled, reissue } = reconcile(pending, new Set(["inv-101"]));
log("", `reconciled: ${settled.map((o) => o.id)} already settled · ${reissue.map((o) => o.id)} re-issued once after rotation`);

// ── 2. new keys (staged in .env before anything is sent) ───────────────────
if (!env[`${L}_NEXT_PRIVATE_KEY`]) {
  setEnvValue(`${L}_NEXT_PRIVATE_KEY`, `0x${randomBytes(32).toString("hex")}`);
  setEnvValue(`${L}_NEXT_MLDSA_SEED`, `0x${randomBytes(32).toString("hex")}`);
  env = loadEnv();
}
const newAccount = privateKeyToAccount(hexSecret(env, `${L}_NEXT_PRIVATE_KEY`));
const newPq = seedKeys(hexSecret(env, `${L}_NEXT_MLDSA_SEED`));
if ((await pub.getTransactionCount({ address: newAccount.address })) !== 0) throw new Error("new payout address has already spent");
log("2 keys", `new payout ${newAccount.address} (never spent) · new ML-DSA-65 key ${pqPubkeyHash(newPq.publicKey).slice(0, 18)}…`);

// ── 3. dual-signed rotation statement, verified before publishing ──────────
const hedera = Client.forTestnet().setOperator(AccountId.fromString(env.HEDERA_ACCOUNT_ID), PrivateKey.fromStringECDSA(hexSecret(env, "HEDERA_PRIVATE_KEY").slice(2)));
const topic = env.HCS_KEYS_TOPIC_ID;
const newKeyUri = await publishDocument(hedera, topic, Buffer.from(newPq.publicKey).toString("hex"));
const statement = {
  agent: name,
  epochOld,
  epochNew: epochOld + 1,
  alg: PQ_ALG,
  pubkeyHashNew: pqPubkeyHash(newPq.publicKey),
  payoutNew: newAccount.address,
  timestamp: Math.floor(Date.now() / 1000),
};
const doc: RotationDocument = {
  v: 1,
  rotation: await signRotation(statement, { account: oldAccount, pq: oldPq }, newPq),
  oldAddress: oldAccount.address,
  oldPqPubkeyUri: record?.pubkeyUri,
  newPqPubkeyUri: newKeyUri,
};
const known: Record<string, Uint8Array> = { [newKeyUri]: newPq.publicKey, ...(record?.pubkeyUri && oldPq ? { [record.pubkeyUri]: oldPq.publicKey } : {}) };
const check = await verifyRotationDocument(doc, async (u) => known[u]!);
if (!check.ok) throw new Error(`rotation does not verify: ${check.reason}`);
const rotationUri = await publishDocument(hedera, topic, encodeRotationDocument(doc));
hedera.close();
log("3 rotate", `statement signed by old ${oldPq ? "ECDSA + ML-DSA" : "ECDSA"} key and new ML-DSA key → ${rotationUri} (key ${newKeyUri})`);

// ── 4. funds to the never-spent address (last use of the old key) ──────────
const oldWallet = createWalletClient({ chain, transport, account: oldAccount });
const funds = await pub.getBalance({ address: oldAccount.address });
const { maxFeePerGas, maxPriorityFeePerGas } = await pub.estimateFeesPerGas();
const fee = 21000n * maxFeePerGas; // pin the fee caps so value + max fee never exceeds the balance
if (funds > fee) {
  const hash = await oldWallet.sendTransaction({ to: newAccount.address, value: funds - fee, gas: 21000n, maxFeePerGas, maxPriorityFeePerGas });
  await pub.waitForTransactionReceipt({ hash });
  log("4 funds", `${formatEther(funds - fee)} ETH → ${newAccount.address}  https://sepolia.etherscan.io/tx/${hash}`);
} else log("4 funds", "nothing to move");

// ── 5. ENS: same name, new key, new epoch ───────────────────────────────────
const resolver = await pub.getEnsResolver({ name });
const texts = toTextRecords({ alg: PQ_ALG, pubkeyHash: statement.pubkeyHashNew, pubkeyUri: newKeyUri, epoch: statement.epochNew, rotationUri });
const ensHash = await setRecords(ownerWallet, { name, resolverAddress: resolver, coins: [{ coin: 60, value: newAccount.address }], texts });
await pub.waitForTransactionReceipt({ hash: ensHash });
const ttr = (performance.now() - t0) / 1000;
log("5 ens", `${name} → epoch ${statement.epochNew}, pq.alg ${PQ_ALG}, new payout  https://sepolia.etherscan.io/tx/${ensHash}`);

// ── promote keys, resume payments ───────────────────────────────────────────
setEnvValue(`${L}_PRIVATE_KEY_EPOCH${epochOld}`, hexSecret(env, `${L}_PRIVATE_KEY`));
setEnvValue(`${L}_PRIVATE_KEY`, hexSecret(env, `${L}_NEXT_PRIVATE_KEY`));
setEnvValue(`${L}_MLDSA_SEED`, hexSecret(env, `${L}_NEXT_MLDSA_SEED`));
setEnvValue(`${L}_NEXT_PRIVATE_KEY`, "");
setEnvValue(`${L}_NEXT_MLDSA_SEED`, "");
log("done", `agent active on epoch ${statement.epochNew} · TTR ${ttr.toFixed(1)} s`);
