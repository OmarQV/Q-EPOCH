# Q-EPOCH 🔑

**An open protocol that measures, migrates and enforces post-quantum readiness for AI agents.**

> *Humans will get a wallet update. Who updates the agents?*
> **The pipe is quantum-safe. The wallet isn't.**

> 🚧 **Work in progress.** Built from scratch during [ETHGlobal Agentic Markets](https://ethglobal.com/events/agenticmarkets) (Dec 2026, Classic track). This README grows with the code. Every claim here will link to code, a test or an on-chain transaction.

## The problem in one table

We took a snapshot of the public x402 Bazaar catalog on Dec 5, 2026: 20,000+ paid agent services across 15 networks.

| Measurement | Result |
|---|---|
| Agent servers that already negotiate post-quantum TLS (`X25519MLKEM768`) | **91.4%** of 2,777 |
| Agent payout wallets still on classical keys (ECDSA / Ed25519) | **≥ 94.8%** of 2,517 |
| Payout wallets whose public key is already exposed | **46.8%** |
| Share of USDC on EVM chains sitting in exposed wallets | **69.3%** |

The scripts that reproduce these numbers live in [`research/`](research/).

## The protocol

| Rule | What it defines |
|---|---|
| **P1 · Q-READY Record** | How an agent publishes its PQ algorithm, key, epoch and score in its ENS name |
| **P2 · Epoch Rotation Statement** | The message that moves an agent to its next key generation, signed by the old **and** the new key |
| **P3 · Readiness Score** | A public 0–100 formula anyone can recompute |
| **P4 · Gate Policy** | A buyer rule: *"only pay Q-READY counterparties"* |

Three modules implement it:
- **RADAR** measures.
- **MIGRATE** migrates.
- **GATE** enforces.

## Sponsor integrations (live on testnets)
- **Hedera:** RADAR is a self-funding agent. It sells scans via x402 (1 HBAR, [`/api/scan`](https://q-epoch.vercel.app/api/scan?name=alice.qepoch.eth)), keeps its books on HCS ([`qepoch-books` 0.0.11761162](https://hashscan.io/testnet/topic/0.0.11761162)) and publishes ML-DSA keys and rotation statements on HCS ([`qepoch-keys` 0.0.11761568](https://hashscan.io/testnet/topic/0.0.11761568)).
- **ENS (Sepolia, ENSv2):** Q-READY text records on `alice.qepoch.eth`, `bob.qepoch.eth` and `radar.qepoch.eth` give each agent an identity that survives key rotations (`pnpm ens:setup`, `pnpm migrate`).
- **Bloxchain (Sepolia):** GATE is a `BasicAccount` minted from the official `BasicFactory` ([`0xC2fC…D5cC`](https://sepolia.etherscan.io/address/0xC2fCd4d08B1bAb88113dC62B8318801E4f31D5cC)). The owner is a human guardian. The whitelist for `qepochPay()` is the set of Q-READY ENS names, read live. Only the agent's current-epoch key holds the `QEPOCH_AGENT` signing role (`pnpm gate setup`, `pnpm gate pay <label>`):

| Scene | Result on-chain |
|---|---|
| Alice (epoch-2 key) pays `radar.qepoch.eth` (Q-READY) | ✅ [paid](https://sepolia.etherscan.io/tx/0x41ee1f1b813e26eba1047df699904258d0a67abd1e0c7a29df2b2ad7ed88d50f) |
| Alice pays `bob.qepoch.eth` (not Q-READY) | ❌ `TargetNotWhitelisted` [reverted](https://sepolia.etherscan.io/tx/0xae66b2174c87bae6dfaafdaea8ac3d6610722de9d7baff96c534ac4e6fe03846) |
| Alice's old epoch-1 key tries to pay | ❌ `SignerNotAuthorized` [reverted](https://sepolia.etherscan.io/tx/0xc69cd589a8d31e15b20ac226711d3e971883a882009d0f0a4fe918151fea1ba3) |

RADAR reads the same role (`hasRole`, a public view) for the score's `gate` signal: Alice scores 90 and Bob scores 35.

## Repository map
| Path | Content |
|---|---|
| `docs/specs/` | Specs, plans and rules that drive the build (published as required by the event's AI rules) |
| `research/` | Dec 5 census scripts and result summaries |
| `packages/core/` | `@qepoch/core`: protocol SDK (`pq`, `rotation`, `score`) + RADAR (`census`) |
| `data/census-summary.json` | Dec 5 census summary, regenerated with `pnpm census` |
| `AI_USAGE.md` | Where and how AI tools were used |

## License
[MIT](LICENSE)
