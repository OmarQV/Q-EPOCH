// F3/F4 · Creates RADAR's HCS topics and stores their ids in .env:
//   books → `qepoch-books` (HCS_TOPIC_ID): revenue and cost entries
//   keys  → `qepoch-keys` (HCS_KEYS_TOPIC_ID): ML-DSA public keys and rotation documents
// Only RADAR's key can submit, so every message is RADAR's own statement.
//   pnpm hedera:topic [books|keys]          → dry run
//   pnpm hedera:topic [books|keys] --send   → creates the topic (skips if the env var is set)
import { AccountId, Client, PrivateKey, TopicCreateTransaction } from "@hiero-ledger/sdk";
import { hexSecret, loadEnv, setEnvValue } from "./env.ts";

const TOPICS = { books: ["qepoch-books", "HCS_TOPIC_ID"], keys: ["qepoch-keys", "HCS_KEYS_TOPIC_ID"] } as const;
const kind = (process.argv.find((a) => a in TOPICS) ?? "books") as keyof typeof TOPICS;
const [memo, envName] = TOPICS[kind];
const SEND = process.argv.includes("--send");
const env = loadEnv();
const operator = AccountId.fromString(env.HEDERA_ACCOUNT_ID ?? "");
const key = PrivateKey.fromStringECDSA(hexSecret(env, "HEDERA_PRIVATE_KEY").slice(2));
if (env.HEDERA_NETWORK !== "testnet") throw new Error("HEDERA_NETWORK must be testnet");

if (env[envName]) {
  console.log(`${envName} already set: ${env[envName]} → https://hashscan.io/testnet/topic/${env[envName]}`);
} else if (!SEND) {
  console.log(`[plan] create topic "${memo}" paid by ${operator}, submit key = RADAR's key. Re-run with --send.`);
} else {
  const client = Client.forTestnet().setOperator(operator, key);
  const tx = await new TopicCreateTransaction().setTopicMemo(memo).setSubmitKey(key.publicKey).setAdminKey(key.publicKey).execute(client);
  const topicId = (await tx.getReceipt(client)).topicId!.toString();
  setEnvValue(envName, topicId);
  console.log(`[sent] topic ${memo} ${topicId} → https://hashscan.io/testnet/topic/${topicId}`);
  client.close();
}
