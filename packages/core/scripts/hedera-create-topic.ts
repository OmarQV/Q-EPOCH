// F3 · Creates RADAR's HCS topic `qepoch-books` (its public books) and stores HCS_TOPIC_ID in .env.
// Only RADAR's key can submit, so every entry on the topic is RADAR's own statement.
//   pnpm hedera:topic          → dry run
//   pnpm hedera:topic --send   → creates the topic (skips if HCS_TOPIC_ID is already set)
import { AccountId, Client, PrivateKey, TopicCreateTransaction } from "@hiero-ledger/sdk";
import { hexSecret, loadEnv, setEnvValue } from "./env.js";

const SEND = process.argv.includes("--send");
const env = loadEnv();
const operator = AccountId.fromString(env.HEDERA_ACCOUNT_ID ?? "");
const key = PrivateKey.fromStringECDSA(hexSecret(env, "HEDERA_PRIVATE_KEY").slice(2));
if (env.HEDERA_NETWORK !== "testnet") throw new Error("HEDERA_NETWORK must be testnet");

if (env.HCS_TOPIC_ID) {
  console.log(`HCS_TOPIC_ID already set: ${env.HCS_TOPIC_ID} → https://hashscan.io/testnet/topic/${env.HCS_TOPIC_ID}`);
} else if (!SEND) {
  console.log(`[plan] create topic "qepoch-books" paid by ${operator}, submit key = RADAR's key. Re-run with --send.`);
} else {
  const client = Client.forTestnet().setOperator(operator, key);
  const tx = await new TopicCreateTransaction().setTopicMemo("qepoch-books").setSubmitKey(key.publicKey).setAdminKey(key.publicKey).execute(client);
  const topicId = (await tx.getReceipt(client)).topicId!.toString();
  setEnvValue("HCS_TOPIC_ID", topicId);
  console.log(`[sent] topic ${topicId} → https://hashscan.io/testnet/topic/${topicId}`);
  client.close();
}
