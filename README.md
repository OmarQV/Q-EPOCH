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

## Sponsors (planned integration)
- **Hedera:** RADAR is a self-funding agent. It charges for scans via x402, pays for its inputs and keeps its books on HCS.
- **ENS (Sepolia, ENSv2):** Q-READY text records give each agent an identity that survives key rotations.
- **Bloxchain (Sepolia):** a governed account where only dual-signed payments to Q-READY targets are allowed. The old key is rejected on-chain.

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
