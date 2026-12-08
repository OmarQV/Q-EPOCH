# Bloxchain builder feedback · Q-EPOCH

Feedback on building with Bloxchain Protocol (Particle CS) at ETHGlobal Agentic Markets, Dec 2026.
We also submitted the [Bloxchain Builder Feedback Form](https://forms.gle/DKkTisEkeEeh7nay7) on Dec 6, 2026.

## What we built
**GATE**: a Bloxchain `BasicAccount` that only pays AI agents that are post-quantum ready (Q-READY in ENS). After a key rotation, the retired key loses the right to sign.

- **Network:** Ethereum Sepolia (testnet), official `BasicFactory` deployment.
- **Versions:** `@bloxchain/sdk` 2.0.2, `@bloxchain/contracts` 2.0.0 (no custom contract).
- **Setup:** several actors share one governed Account: a human owner (guardian), a broadcaster, a recovery key and the agent role.
- **Features used:** allowlisted actions (guard whitelist), meta-transactions signed off-chain, on-chain rejection. We also registered a custom selector `qepochPay()` and a custom role `QEPOCH_AGENT` at runtime, and the whitelist is synced from ENS records.
- **Code:** [`packages/core/scripts/gate.ts`](packages/core/scripts/gate.ts) (setup and payments), [`packages/core/src/gate.ts`](packages/core/src/gate.ts) (policy).

| Scene | On-chain result (Sepolia) |
|---|---|
| GATE account | [`0xC2fCd4d08B1bAb88113dC62B8318801E4f31D5cC`](https://sepolia.etherscan.io/address/0xC2fCd4d08B1bAb88113dC62B8318801E4f31D5cC) |
| Agent with its current key pays a Q-READY payee | ✅ [allowed](https://sepolia.etherscan.io/tx/0x41ee1f1b813e26eba1047df699904258d0a67abd1e0c7a29df2b2ad7ed88d50f) |
| Agent pays a payee that is not Q-READY | ❌ `TargetNotWhitelisted` [reverted](https://sepolia.etherscan.io/tx/0xae66b2174c87bae6dfaafdaea8ac3d6610722de9d7baff96c534ac4e6fe03846) |
| Retired (old epoch) key tries to pay | ❌ `SignerNotAuthorized` [reverted](https://sepolia.etherscan.io/tx/0xc69cd589a8d31e15b20ac226711d3e971883a882009d0f0a4fe918151fea1ba3) |

## Developer experience: 4 / 5
Everything worked in the end, but two points cost us real time.

## What caused the most friction
1. **Gas.** The guard-config and role batches ran out of gas with the suggested limits. We needed about 8-12M gas for the outer transaction and 5M for the inner `gasLimit`. With 2-3M the inner call failed with empty revert data (`0x`), which was hard to diagnose.
2. **Native transfers are not whitelist-gated.** To enforce "only pay approved payees", we registered a custom selector `qepochPay()` with the payee as the call target. A documented pattern for whitelisted payments to EOAs would help.
3. **Runtime selectors.** A runtime-registered selector must reference `handlerForSelectors` on itself, and the agent role also needs permission on the `requestAndApproveExecution` selector. We found both by trial and error.
4. **Revert reasons.** They only became readable after we added the full error ABI and walked the viem error chain.

## What helped
- `flowReadiness`, to debug why a flow was not allowed.
- The official deployment JSON with the factory addresses.
- The SDK types.

## Suggestions
- A gas guide for batched guard and role changes.
- An example of whitelisted payments to EOAs.
- A short checklist for registering a custom selector and role at runtime.
- Exporting the error ABI from the SDK so revert reasons decode out of the box.

## Next steps
We plan to keep building Q-EPOCH after the hackathon, and we are happy to be contacted.
