// F5 · GATE: an agent's governed account (Bloxchain BasicAccount, Sepolia) that only pays Q-READY agents.
//   pnpm gate setup [--send]          → mint the account (owner = guardian), fund it, register qepochPay(),
//                                       whitelist = Q-READY names read live from ENS,
//                                       role QEPOCH_AGENT = alice's current-epoch key (older keys revoked)
//   pnpm gate pay <label> [--old] [--send]
//                                     → alice (or, with --old, her most recent retired key) signs a 0.0001 ETH payment
//                                       to <label>.qepoch.eth; the broadcaster submits it. Dry run = simulate only.
// Owner and agent sign EIP-712 meta-transactions; only the broadcaster sends and pays gas.
import { addEnsContracts } from "@ensdomains/ensjs";
import official from "@bloxchain/contracts/official-deployed-addresses.json" with { type: "json" };
import {
  BasicFactory,
  EngineBlox,
  GUARD_CONTROLLER_FUNCTION_SELECTORS as GC_SEL,
  GUARD_CONTROLLER_OPERATION_TYPES as GC_OP,
  GuardConfigActionType,
  GuardController,
  MetaTransactionSigner,
  RUNTIME_RBAC_FUNCTION_SELECTORS as RBAC_SEL,
  RUNTIME_RBAC_OPERATION_TYPES as RBAC_OP,
  RoleConfigActionType,
  RuntimeRBAC,
  TxAction,
  basicFactorySendGasLimit,
  encodeAddFunctionToRole,
  encodeAddTargetToWhitelist,
  encodeAddWallet,
  encodeCreateRole,
  encodeRegisterFunction,
  encodeRemoveTargetFromWhitelist,
  encodeRevokeWallet,
  flowReadiness,
  formatFlowReadiness,
  getOfficialAddress,
  getOfficialBasicMint,
  guardConfigBatchExecutionParams,
  metaTxDeadlineFor,
  resolveHandlerForSelectors,
  resolveOfficialNetwork,
  roleConfigBatchExecutionParams,
} from "@bloxchain/sdk";
import { BaseError, ContractFunctionRevertedError, createPublicClient, createWalletClient, formatEther, http, keccak256, parseEther, toBytes, toFunctionSelector, type Address, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { ALL_ERROR_ABI, basicAccountAbi } from "@bloxchain/sdk/abi";
import { readQReady } from "../src/ens.ts";
import { GATE_AGENT_ROLE, GATE_PAY_OPERATION, GATE_PAY_SIGNATURE, allowedPayees, syncPlan, type Payee } from "../src/gate.ts";
import { ensureTestSecrets, hexSecret, loadEnv, setEnvValue } from "./env.ts";

const [cmd = "setup", target] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const SEND = process.argv.includes("--send");
const OLD = process.argv.includes("--old");
ensureTestSecrets(["BLOX_BROADCASTER_PRIVATE_KEY", "BLOX_RECOVERY_PRIVATE_KEY"]);
const env = loadEnv();
const parent = env.ENS_PARENT || "qepoch.eth";
const transport = http(env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com");
const pub = createPublicClient({ chain: sepolia, transport });
const ens = createPublicClient({ chain: addEnsContracts(sepolia), transport });
const owner = privateKeyToAccount(hexSecret(env, "OWNER_PRIVATE_KEY")); // guardian
const broadcaster = privateKeyToAccount(hexSecret(env, "BLOX_BROADCASTER_PRIVATE_KEY"));
const recovery = privateKeyToAccount(hexSecret(env, "BLOX_RECOVERY_PRIVATE_KEY"));
const ownerWallet = createWalletClient({ chain: sepolia, transport, account: owner });
const bcWallet = createWalletClient({ chain: sepolia, transport, account: broadcaster });
const network = resolveOfficialNetwork(official as unknown as Parameters<typeof resolveOfficialNetwork>[0], sepolia.id);
const guardDefs = getOfficialAddress(network, "GuardControllerDefinitions");
const rbacDefs = getOfficialAddress(network, "RuntimeRBACDefinitions");
const PAY = toFunctionSelector(GATE_PAY_SIGNATURE);
const REQ = GC_SEL.REQUEST_AND_APPROVE_EXECUTION_SELECTOR as Hex;
const AGENT_ROLE = keccak256(toBytes(GATE_AGENT_ROLE));
const bit = (...a: TxAction[]) => a.reduce<number>((m, x) => m | (1 << x), 0);
const tx = (h: string) => `https://sepolia.etherscan.io/tx/${h}`;
const log = (step: string, msg: string) => console.log(`${step.padEnd(10)} ${msg}`);

async function payees(): Promise<Payee[]> {
  return Promise.all(
    ["alice", "bob", "radar"].map(async (l) => {
      const name = `${l}.${parent}`;
      return { name, address: await ens.getEnsAddress({ name }), qready: !!(await readQReady(ens, name)) };
    }),
  );
}

/** Owner signs a config batch as a meta-transaction; the broadcaster submits it. */
async function ownerBatch(account: Address, b: { handler: Hex; op: Hex; exec: Hex; params: Hex }) {
  const gc = new GuardController(pub, bcWallet, account, sepolia);
  const params = await gc.createMetaTxParams(account, b.handler, TxAction.SIGN_META_REQUEST_AND_APPROVE, await metaTxDeadlineFor(pub, 3600), 0n, owner.address);
  const signer = new MetaTransactionSigner(pub, undefined, account, sepolia);
  const unsigned = await signer.createUnsignedMetaTransactionForNew(
    { requester: owner.address, target: account, value: 0n, gasLimit: 5_000_000n, operationType: b.op, executionSelector: b.exec, executionParams: b.params },
    params,
  );
  return signer.signMetaTransaction(unsigned, owner.address, hexSecret(env, "OWNER_PRIVATE_KEY"));
}

async function fund(to: Address, min: string, amount: string, label: string) {
  const bal = await pub.getBalance({ address: to });
  if (bal >= parseEther(min)) return;
  if (!SEND) return log("plan", `guardian funds ${label} with ${amount} ETH`);
  const h = await ownerWallet.sendTransaction({ to, value: parseEther(amount) });
  await pub.waitForTransactionReceipt({ hash: h });
  log("fund", `${label} +${amount} ETH  ${tx(h)}`);
}

async function setup() {
  // 1. mint (owner = guardian, self-owner mint as the official factory requires)
  let account = env.BLOX_ACCOUNT_ADDRESS as Address | undefined;
  if (!account) {
    if (!SEND) return log("plan", `mint BasicAccount via factory ${getOfficialBasicMint(network).factory} (owner ${owner.address}, broadcaster ${broadcaster.address}, recovery ${recovery.address}, timelock 1 day). Re-run with --send.`);
    const factory = new BasicFactory(pub, ownerWallet, getOfficialBasicMint(network).factory, sepolia, basicFactorySendGasLimit(network));
    const res = await factory.cloneBlox({ initialOwner: owner.address, broadcaster: broadcaster.address, recovery: recovery.address, timeLockPeriodSec: 86_400n }, { from: owner.address });
    account = factory.cloneAddressFromReceipt(await res.wait()) ?? undefined;
    if (!account) throw new Error("no BloxCloned event in the mint receipt");
    setEnvValue("BLOX_ACCOUNT_ADDRESS", account);
    log("1 mint", `BasicAccount ${account}  ${tx(res.hash)}`);
  } else log("1 mint", `BasicAccount ${account} (from .env)`);
  await fund(broadcaster.address, "0.001", "0.003", "broadcaster");
  await fund(account, "0.0003", "0.001", "account");

  const gc = new GuardController(pub, bcWallet, account, sepolia);
  const rbac = new RuntimeRBAC(pub, bcWallet, account, sepolia);
  const list = await payees();
  for (const p of list) log("ens", `${p.name.padEnd(18)} ${p.address} ${p.qready ? "Q-READY" : "not Q-READY"}`);

  // 2. guard: register qepochPay(), whitelist = Q-READY payees
  const registered = (await gc.getSupportedFunctions()).some((s) => s.toLowerCase() === PAY);
  const have = registered ? await gc.getFunctionWhitelistTargets(PAY) : [];
  const plan = syncPlan(allowedPayees(list), have);
  const guard = [
    ...(registered ? [] : [{ actionType: GuardConfigActionType.REGISTER_FUNCTION, data: encodeRegisterFunction(pub, guardDefs, GATE_PAY_SIGNATURE, GATE_PAY_OPERATION, [TxAction.SIGN_META_REQUEST_AND_APPROVE, TxAction.EXECUTE_META_REQUEST_AND_APPROVE]) }]),
    ...plan.add.map((a) => ({ actionType: GuardConfigActionType.ADD_TARGET_TO_WHITELIST, data: encodeAddTargetToWhitelist(pub, guardDefs, PAY, a) })),
    ...plan.remove.map((a) => ({ actionType: GuardConfigActionType.REMOVE_TARGET_FROM_WHITELIST, data: encodeRemoveTargetFromWhitelist(pub, guardDefs, PAY, a) })),
  ];
  log("2 guard", `${registered ? "" : `register ${GATE_PAY_SIGNATURE} ${PAY} · `}whitelist +[${plan.add}] -[${plan.remove}]`);
  if (guard.length && SEND) {
    const signed = await ownerBatch(account, { handler: GC_SEL.GUARD_CONFIG_BATCH_META_SELECTOR as Hex, op: GC_OP.CONTROLLER_CONFIG_BATCH as Hex, exec: GC_SEL.GUARD_CONFIG_BATCH_EXECUTE_SELECTOR as Hex, params: guardConfigBatchExecutionParams(pub, guardDefs, guard) });
    const res = await gc.guardConfigBatchRequestAndApprove(signed, { from: broadcaster.address, gas: 12_000_000n });
    await gc.waitForTransactionAndAssertInner(res);
    log("", `guard batch ${tx(res.hash)}`);
  }

  // 3. roles: QEPOCH_AGENT may sign qepochPay(); broadcaster may execute it; wallets = alice's current key
  const alice = list.find((p) => p.name.startsWith("alice."))!.address!;
  const roleExists = (await gc.getSupportedRoles()).some((r) => r.toLowerCase() === AGENT_ROLE);
  const wallets = roleExists ? await rbac.getAuthorizedWallets(AGENT_ROLE) : [];
  const w = syncPlan([alice], wallets);
  const roles = [
    ...(roleExists
      ? []
      : [
          { actionType: RoleConfigActionType.CREATE_ROLE, data: encodeCreateRole(pub, rbacDefs, GATE_AGENT_ROLE, 3n) },
          { actionType: RoleConfigActionType.ADD_FUNCTION_TO_ROLE, data: encodeAddFunctionToRole(pub, rbacDefs, AGENT_ROLE, { functionSelector: PAY, grantedActionsBitmap: bit(TxAction.SIGN_META_REQUEST_AND_APPROVE) }) },
          { actionType: RoleConfigActionType.ADD_FUNCTION_TO_ROLE, data: encodeAddFunctionToRole(pub, rbacDefs, AGENT_ROLE, { functionSelector: REQ, grantedActionsBitmap: bit(TxAction.SIGN_META_REQUEST_AND_APPROVE), handlerForSelectors: await resolveHandlerForSelectors(gc, REQ) }) },
          { actionType: RoleConfigActionType.ADD_FUNCTION_TO_ROLE, data: encodeAddFunctionToRole(pub, rbacDefs, EngineBlox.BROADCASTER_ROLE as Hex, { functionSelector: PAY, grantedActionsBitmap: bit(TxAction.EXECUTE_META_REQUEST_AND_APPROVE) }) },
        ]),
    ...w.add.map((a) => ({ actionType: RoleConfigActionType.ADD_WALLET, data: encodeAddWallet(pub, rbacDefs, AGENT_ROLE, a) })),
    ...w.remove.map((a) => ({ actionType: RoleConfigActionType.REVOKE_WALLET, data: encodeRevokeWallet(pub, rbacDefs, AGENT_ROLE, a) })),
  ];
  log("3 roles", `${roleExists ? "" : `create ${GATE_AGENT_ROLE} · `}signer +[${w.add}] -[${w.remove}]`);
  if (roles.length && SEND) {
    const signed = await ownerBatch(account, { handler: RBAC_SEL.ROLE_CONFIG_BATCH_META_SELECTOR as Hex, op: RBAC_OP.ROLE_CONFIG_BATCH as Hex, exec: RBAC_SEL.ROLE_CONFIG_BATCH_EXECUTE_SELECTOR as Hex, params: roleConfigBatchExecutionParams(pub, rbacDefs, roles) });
    const res = await rbac.roleConfigBatchRequestAndApprove(signed, { from: broadcaster.address, gas: 12_000_000n });
    await rbac.waitForTransactionAndAssertInner(res);
    log("", `role batch ${tx(res.hash)}`);
  }

  if (SEND || (registered && roleExists)) {
    const r = await flowReadiness(gc, {
      selector: PAY,
      targets: allowedPayees(list),
      roles: [
        { role: AGENT_ROLE, actions: [TxAction.SIGN_META_REQUEST_AND_APPROVE] },
        { role: EngineBlox.BROADCASTER_ROLE as Hex, actions: [TxAction.EXECUTE_META_REQUEST_AND_APPROVE] },
      ],
      accountAddress: account,
    });
    log("ready", r.open ? "flow open: agent can pay Q-READY payees" : formatFlowReadiness(r));
  }
}

async function pay(label: string) {
  const account = env.BLOX_ACCOUNT_ADDRESS as Address;
  if (!account) throw new Error("BLOX_ACCOUNT_ADDRESS missing: run pnpm gate setup --send");
  const name = `${label}.${parent}`;
  const to = await ens.getEnsAddress({ name });
  if (!to) throw new Error(`${name} has no address`);
  // --old: the most recent retired key (ALICE_PRIVATE_KEY_EPOCH<n>, written by pnpm migrate)
  const retired = Object.keys(env).filter((k) => /^ALICE_PRIVATE_KEY_EPOCH\d+$/.test(k) && env[k]).sort((a, b) => parseInt(a.slice(23)) - parseInt(b.slice(23)));
  const keyName = OLD ? retired.at(-1) ?? "ALICE_PRIVATE_KEY_EPOCH1" : "ALICE_PRIVATE_KEY";
  const signer = privateKeyToAccount(hexSecret(env, keyName));
  const value = parseEther("0.0001");
  log("pay", `alice (${OLD ? `retired epoch-${keyName.slice(23)} key` : "current key"} ${signer.address}) → ${name} ${to} · ${formatEther(value)} ETH from ${account}`);

  const gc = new GuardController(pub, bcWallet, account, sepolia);
  const params = await gc.createMetaTxParams(account, REQ, TxAction.SIGN_META_REQUEST_AND_APPROVE, await metaTxDeadlineFor(pub, 3600), 0n, signer.address);
  const ms = new MetaTransactionSigner(pub, undefined, account, sepolia);
  const unsigned = await ms.createUnsignedMetaTransactionForNew(
    { requester: signer.address, target: to, value, gasLimit: 50_000n, operationType: keccak256(toBytes(GATE_PAY_OPERATION)), executionSelector: PAY, executionParams: "0x" },
    params,
  );
  const signed = await ms.signMetaTransaction(unsigned, signer.address, hexSecret(env, keyName));

  // The guard decides; simulate first so the reason is readable, then (with --send) put it on-chain either way.
  let reason = "";
  try {
    await pub.simulateContract({ address: account, abi: [...basicAccountAbi, ...ALL_ERROR_ABI], functionName: "requestAndApproveExecution", args: [signed], account: broadcaster.address });
  } catch (e) {
    const r = e instanceof BaseError ? (e.walk((x) => x instanceof ContractFunctionRevertedError) as ContractFunctionRevertedError | null) : null;
    reason = r?.data ? `${r.data.errorName}(${(r.data.args ?? []).join(", ")})` : String((e as Error).message).split("\n")[0];
  }
  log("guard", reason ? `REJECTED: ${reason}` : "allowed");
  if (!SEND) return;
  const res = await gc.requestAndApproveExecution(signed, { from: broadcaster.address, gas: 3_000_000n, simulationMode: "skip" });
  const receipt = await pub.waitForTransactionReceipt({ hash: res.hash as Hex });
  if (receipt.status === "success") await gc.waitForTransactionAndAssertInner(res);
  log(receipt.status === "success" ? "paid" : "reverted", `${receipt.status} on-chain  ${tx(res.hash)}`);
}

if (cmd === "setup") await setup();
else if (cmd === "pay" && target) await pay(target);
else console.log("usage: pnpm gate setup [--send] | pnpm gate pay <label> [--old] [--send]");
