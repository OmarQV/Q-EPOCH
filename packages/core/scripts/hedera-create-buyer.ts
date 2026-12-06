// Test buyer for the end-to-end x402 check: a new ECDSA testnet account funded by RADAR's account.
// It is OUR account, so its payments are excluded from RADAR's revenue (own accounts).
//   pnpm hedera:buyer          → dry run
//   pnpm hedera:buyer --send   → creates it with 10 HBAR (skips if BUYER_HEDERA_ACCOUNT_ID is set)
import { AccountCreateTransaction, AccountId, Client, Hbar, PrivateKey } from "@hiero-ledger/sdk";
import { hexSecret, loadEnv, setEnvValue } from "./env.ts";

const SEND = process.argv.includes("--send");
const env = loadEnv();
if (env.BUYER_HEDERA_ACCOUNT_ID) {
  console.log(`BUYER_HEDERA_ACCOUNT_ID already set: ${env.BUYER_HEDERA_ACCOUNT_ID}`);
} else if (!SEND) {
  console.log(`[plan] create a testnet ECDSA account with 10 HBAR, paid by ${env.HEDERA_ACCOUNT_ID}. Re-run with --send.`);
} else {
  const client = Client.forTestnet().setOperator(AccountId.fromString(env.HEDERA_ACCOUNT_ID), PrivateKey.fromStringECDSA(hexSecret(env, "HEDERA_PRIVATE_KEY").slice(2)));
  const key = PrivateKey.generateECDSA();
  const tx = await new AccountCreateTransaction().setECDSAKeyWithAlias(key).setInitialBalance(new Hbar(10)).execute(client);
  const id = (await tx.getReceipt(client)).accountId!.toString();
  setEnvValue("BUYER_HEDERA_PRIVATE_KEY", `0x${key.toStringRaw()}`);
  setEnvValue("BUYER_HEDERA_ACCOUNT_ID", id);
  console.log(`[sent] buyer ${id} → https://hashscan.io/testnet/account/${id}`);
  client.close();
}
