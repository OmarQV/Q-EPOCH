// F2 · ENS on Sepolia: subnames alice / bob / radar under ENS_PARENT and their records.
//   pnpm ens:setup          → dry run: shows state and the plan, sends nothing
//   pnpm ens:setup --send   → sends the missing transactions (idempotent: skips what is done)
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { createPublicClient, createWalletClient, formatEther, http, zeroAddress, type Address, type Hash } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { addEnsContracts } from "@ensdomains/ensjs";
import { getNameRegistries, getOwner } from "@ensdomains/ensjs/public/v2";
import { createSubname, deploySubregistryWriteParameters, setRecords, setSubregistry } from "@ensdomains/ensjs/wallet/v2";
import { readQReady, toTextRecords } from "../src/ens.ts";
import { generatePqKeys, pqPubkeyHash, PQ_ALG } from "../src/pq.ts";
import { ensureTestSecrets, hexSecret, loadEnv } from "./env.ts";

const SEND = process.argv.includes("--send");
const KEY_BASE_URL = "https://raw.githubusercontent.com/OmarQV/Q-EPOCH/main/data/keys";

const generated = ensureTestSecrets(["ALICE_PRIVATE_KEY", "BOB_PRIVATE_KEY", "RADAR_MLDSA_SEED"]);
if (generated.length) console.log(`generated test secrets in .env: ${generated.join(", ")}`);
const env = loadEnv();
const parent = env.ENS_PARENT || "qepoch.eth";
const chain = addEnsContracts(sepolia);
const transport = http(env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com");
const owner = privateKeyToAccount(hexSecret(env, "OWNER_PRIVATE_KEY"));
const pub = createPublicClient({ chain, transport });
const wallet = createWalletClient({ chain, transport, account: owner });

const alice = privateKeyToAccount(hexSecret(env, "ALICE_PRIVATE_KEY")).address;
const bob = privateKeyToAccount(hexSecret(env, "BOB_PRIVATE_KEY")).address;
const radarPq = generatePqKeys(Buffer.from(hexSecret(env, "RADAR_MLDSA_SEED").slice(2), "hex"));

// RADAR's public key is published in the repo and pinned in ENS by its hash.
const radarName = `radar.${parent}`;
mkdirSync(new URL(`../../../data/keys/${radarName}/`, import.meta.url), { recursive: true });
writeFileSync(new URL(`../../../data/keys/${radarName}/epoch-1.pub`, import.meta.url), Buffer.from(radarPq.publicKey).toString("hex") + "\n");

const subnames: { label: string; addr: Address; texts: { key: string; value: string }[] }[] = [
  { label: "alice", addr: alice, texts: [{ key: "description", value: "Q-EPOCH demo seller agent. Classical key (epoch 1) until MIGRATE rotates it." }] },
  { label: "bob", addr: bob, texts: [{ key: "description", value: "Q-EPOCH demo seller agent that never migrates (not Q-READY)." }] },
  {
    label: "radar",
    addr: owner.address,
    texts: [
      { key: "description", value: "RADAR: Q-EPOCH post-quantum readiness scanner for AI agents." },
      ...toTextRecords({ alg: PQ_ALG, pubkeyHash: pqPubkeyHash(radarPq.publicKey), pubkeyUri: `${KEY_BASE_URL}/${radarName}/epoch-1.pub`, epoch: 1 }),
    ],
  },
];

async function send(what: string, tx: () => Promise<Hash>) {
  if (!SEND) return console.log(`  [plan] ${what}`);
  const hash = await tx();
  const r = await pub.waitForTransactionReceipt({ hash });
  if (r.status !== "success") throw new Error(`${what} reverted: ${hash}`);
  console.log(`  [sent] ${what}  gas ${r.gasUsed}  https://sepolia.etherscan.io/tx/${hash}`);
}

const [subregistry, parentRegistry] = await getNameRegistries(pub, { name: parent });
const resolver = await pub.getEnsResolver({ name: parent });
console.log(`${parent}: owner ${await getOwner(pub, { name: parent } as never)} · resolver ${resolver} · subregistry ${subregistry}`);
console.log(`signer ${owner.address} · balance ${formatEther(await pub.getBalance({ address: owner.address }))} ETH · gas price ${formatEther(await pub.getGasPrice(), "gwei")} gwei`);
if (!parentRegistry) throw new Error(`${parent} not found in the ENSv2 registry`);

let registry = subregistry;
if (registry === zeroAddress) {
  const params = deploySubregistryWriteParameters(wallet, {
    factoryAddress: chain.contracts.ensVerifiableFactory.address,
    implAddress: chain.contracts.ensUserRegistryImpl.address,
    salt: BigInt(`0x${randomBytes(32).toString("hex")}`),
  });
  // simulate first to learn the proxy address the factory will deploy
  const sim = SEND ? ((await pub.simulateContract(params as never)) as unknown as { request: never; result: Address }) : null;
  await send("deploy a UserRegistry for the subnames", () => wallet.writeContract(sim!.request));
  registry = sim?.result ?? zeroAddress;
  await send(`attach it as the subregistry of ${parent}`, () =>
    setSubregistry(wallet, { registryAddress: parentRegistry, label: parent.split(".")[0], subregistryAddress: registry }),
  );
}

for (const s of subnames) {
  const name = `${s.label}.${parent}`;
  const subOwner = registry === zeroAddress ? null : await getOwner(pub, { name } as never).catch(() => null);
  const exists = !!subOwner && subOwner !== zeroAddress; // getOwner returns the zero address for unregistered names
  if (!exists)
    await send(`create ${name}`, () =>
      createSubname(wallet, { registryAddress: registry, label: s.label, owner: owner.address, subregistryAddress: zeroAddress, resolverAddress: resolver, roleBitmap: BigInt(`0x${"1".repeat(64)}`) }),
    );
  const current = await pub.getEnsAddress({ name }).catch(() => null);
  const pqHash = s.texts.find((t) => t.key === "pq.pubkey")?.value;
  const pqDone = !pqHash || (await readQReady(pub, name))?.pubkeyHash === pqHash;
  if (current?.toLowerCase() !== s.addr.toLowerCase() || !pqDone)
    await send(`records of ${name}: addr ${s.addr} + ${s.texts.map((t) => t.key).join(", ")}`, () =>
      setRecords(wallet, { name, resolverAddress: resolver, coins: [{ coin: 60, value: s.addr }], texts: s.texts }),
    );
}

if (SEND) console.log(`\n${radarName} Q-READY:`, await readQReady(pub, radarName));
else console.log("\nDry run. Re-run with --send to execute.");
