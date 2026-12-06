# Q-EPOCH

**An open protocol that measures, migrates and enforces post-quantum readiness for AI agents.**

> *Humans will get a wallet update. Who updates the agents?*
> **The pipe is quantum-safe. The wallet isn't.**

[**Live app →** q-epoch.vercel.app](https://q-epoch.vercel.app) · [MCP server](#use-it-from-your-agent-mcp) · [On-chain proof](#sponsor-integrations-live-on-testnets) · Built from scratch at [ETHGlobal Agentic Markets](https://ethglobal.com/events/agenticmarkets) (Dec 2026, Classic track)

![Q-EPOCH RADAR scanning vitalik.eth: 0 out of 100, an exposed classical key, and no published post-quantum key](docs/img/vitalik-readiness-scan.png)

*Live demo capture on Dec 6, 2026. RADAR scored `vitalik.eth` 0/100 and flagged an exposed classical key with $81.82 in USDC on Base at the time of the scan.*

## Try it in 60 seconds
| What | Where | Wallet? |
|---|---|---|
| **Scan `vitalik.eth`** from the scanner presets, or enter an ENS name or `0x` address for a free readiness score and breakdown | [q-epoch.vercel.app](https://q-epoch.vercel.app) | No |
| **GATE demo**: Alice pays through a Bloxchain account; pick her key and the payee, see the on-chain decision | [#demo](https://q-epoch.vercel.app/#demo) | No |
| **Try MIGRATE** with your wallet: sign an Epoch Rotation Statement with the current key and a new ML-DSA-65 key, then publish it to Hedera | [#migrate](https://q-epoch.vercel.app/#migrate) | Yes (message signature) |
| **Ask from your agent** (Claude, Codex, Cursor, VS Code, Gemini) | `claude mcp add --transport http qepoch https://q-epoch.vercel.app/api/mcp` | No |
| **Buy the signed report** for 1 HBAR over x402 | `pnpm pay-scan "https://q-epoch.vercel.app/api/scan?name=alice.qepoch.eth"` | Hedera testnet account |

## The problem
AI agents already pay each other over x402. Post-quantum TLS protects transport, while most payout wallets in our sample still use classical signing keys. An exposed classical public key is a migration priority once quantum computers can attack the signature scheme. Agents need a way to identify exposure and rotate keys while preserving their identity.

Census of the public x402 Bazaar catalog, **snapshot Dec 5, 2026** (20,000+ cataloged paid services, 15 networks). We identified 2,517 payout wallets and tried 2,777 HTTPS hosts. Of those hosts, 2,627 returned a TLS result.

| Measurement | Result |
|---|---|
| Agent servers that already negotiate post-quantum TLS (`X25519MLKEM768`) | **91.4%** (2,402 of 2,627 reachable hosts) |
| Agent payout wallets still on classical keys (ECDSA / Ed25519) | **≥ 94.8%** of 2,517 |
| Payout wallets whose public key is already exposed | **46.8%** |
| Share of USDC on EVM chains sitting in exposed wallets | **69.3%** |

Reproduce with `pnpm census` ([`research/`](research/), [`data/census-summary.json`](data/census-summary.json)).

## How it works
```mermaid
flowchart LR
  A[Agent<br/>name.eth] -->|scan| R(RADAR<br/>0–100 score)
  R -->|not ready| M(MIGRATE<br/>old key + new ML-DSA key)
  M -->|Q-READY records| E[(ENS<br/>pq.* text records)]
  M -->|key + rotation doc| H[(Hedera HCS)]
  E --> G(GATE<br/>Bloxchain account)
  G -->|only pays Q-READY payees<br/>only current-epoch key signs| P[Payee]
  R -->|x402 · 1 HBAR| B[(HCS books)]
```

| Module | Does | Built on |
|---|---|---|
| **RADAR** measures | Public 0–100 Readiness Score for any agent. Free preview; the ML-DSA-65-signed report is sold over x402 and every sale is booked on HCS | Hedera x402, HCS, ENS reads |
| **MIGRATE** rotates | The full demo pauses payouts, reconciles pending payments, signs an Epoch Rotation Statement with both keys, moves funds and updates ENS. The browser flow signs and publishes the rotation on HCS without transferring funds | ENS text records, HCS documents |
| **GATE** enforces | A governed account whose payee whitelist is rebuilt from ENS (only Q-READY names) and whose signing role belongs only to the agent's current-epoch key | Bloxchain `BasicAccount` |

### The protocol (four rules, all tested)
| Rule | What it defines | Code |
|---|---|---|
| **P1 · Q-READY Record** | ENS text records `pq.alg`, `pq.pubkey` (keccak256 of the ML-DSA key), `pq.pubkey.uri`, `pq.epoch`, `pq.rotation`, `pq.score`. RADAR can also recognize a bare address through a verified HCS rotation | [`ens.ts`](packages/core/src/ens.ts) |
| **P2 · Epoch Rotation Statement** | Canonical bytes signed by the old key (authorizes) and the new ML-DSA-65 key (proves possession) | [`rotation.ts`](packages/core/src/rotation.ts) |
| **P3 · Readiness Score** | Starts at 35 and deducts 35 for key exposure plus up to 20 for value at risk. Verified signals add up to 10 for PQ TLS, 30 for Q-READY, 15 for rotation and 10 for GATE. The result is clamped to 0–100. | [`score.ts`](packages/core/src/score.ts) |
| **P4 · Gate Policy** | "Only pay Q-READY counterparties", enforced on-chain | [`gate.ts`](packages/core/src/gate.ts) |

## Sponsor integrations (live on testnets)
- **Hedera:** RADAR offers signed scans via x402 (1 HBAR, [`/api/scan`](https://q-epoch.vercel.app/api/scan?name=alice.qepoch.eth)), keeps its books on HCS ([`qepoch-books` 0.0.11761162](https://hashscan.io/testnet/topic/0.0.11761162/messages)) and publishes ML-DSA keys and rotation statements on HCS ([`qepoch-keys` 0.0.11761568](https://hashscan.io/testnet/topic/0.0.11761568/messages)). Visitors who migrate in the browser get their rotation published there too.
- **ENS (Sepolia):** Q-READY text records on [`alice.qepoch.eth`](https://sepolia.app.ens.domains/alice.qepoch.eth?tab=records), [`bob.qepoch.eth`](https://sepolia.app.ens.domains/bob.qepoch.eth?tab=records) and [`radar.qepoch.eth`](https://sepolia.app.ens.domains/radar.qepoch.eth?tab=records) preserve the agents’ names across rotation. Alice and RADAR publish post-quantum records. Bob is the classical baseline.
- **Bloxchain (Sepolia):** GATE is a `BasicAccount` minted from the official `BasicFactory` ([`0xC2fC…D5cC`](https://sepolia.etherscan.io/address/0xC2fCd4d08B1bAb88113dC62B8318801E4f31D5cC)). The owner is a human guardian. The whitelist for `qepochPay()` is the set of Q-READY ENS names, read live. Only the agent's current-epoch key holds the `QEPOCH_AGENT` signing role (`pnpm gate setup`, `pnpm gate pay <label>`):

| Scene | Result on-chain |
|---|---|
| Alice (epoch-2 key) pays `radar.qepoch.eth` (Q-READY) | ✅ [paid](https://sepolia.etherscan.io/tx/0x41ee1f1b813e26eba1047df699904258d0a67abd1e0c7a29df2b2ad7ed88d50f) |
| Alice pays `bob.qepoch.eth` (not Q-READY) | ❌ `TargetNotWhitelisted` [reverted](https://sepolia.etherscan.io/tx/0xae66b2174c87bae6dfaafdaea8ac3d6610722de9d7baff96c534ac4e6fe03846) |
| Alice's old epoch-1 key tries to pay | ❌ `SignerNotAuthorized` [reverted](https://sepolia.etherscan.io/tx/0xc69cd589a8d31e15b20ac226711d3e971883a882009d0f0a4fe918151fea1ba3) |

RADAR reads the same role (`hasRole`, a public view) for the score's GATE signal: Alice scores **90**, Bob **35**.

## Use it from your agent (MCP)
`/api/mcp` is a stateless MCP server (Streamable HTTP, JSON-RPC). Three read-only tools:

| Tool | Returns |
|---|---|
| `scan_agent { target }` | Score, breakdown and signals for any ENS name or `0x` address |
| `gate_check { to, signer? }` | The GATE's live decision (signer role + payee whitelist) |
| `census` | The dated census summary |

The panel's **Connect via MCP** drawer has copy-paste config for Claude Code, Claude Desktop, Codex, Cursor, VS Code and Gemini CLI.

## Economic model
- **Pricing:** web and MCP score previews are free. A signed RADAR report costs **1 HBAR** on Hedera testnet via x402.
- **Observed in the demo:** the team’s test buyer paid for reports end to end, and those payments appear in the [HCS books](https://hashscan.io/testnet/topic/0.0.11761162/messages). The panel excludes our buyer accounts (`OWN_HEDERA_ACCOUNTS`) and showed **0 HBAR in third-party revenue** at the time of review.
- **Operating costs:** RADAR pays Hedera publication fees. A paid third-party input is still pending. The books support recording input costs and computing margin.

## Run it locally
Requires Node ≥ 24 and pnpm 10.
```bash
pnpm install
cp .env.example .env          # fill in testnet keys (Hedera testnet, Sepolia)
pnpm test                     # 37 protocol tests (vitest)
pnpm --dir apps/web dev       # panel at http://localhost:3000
```
| Script | Does |
|---|---|
| `pnpm census` | Rebuilds the x402 Bazaar census summary |
| `pnpm ens:setup` | Writes the Q-READY records for the demo agents (Sepolia) |
| `pnpm hedera:topic` / `hedera:buyer` | Creates the HCS topics / a test buyer account |
| `pnpm pay-scan <url>` | Buys a signed scan over x402 |
| `pnpm migrate <label> [--send]` | Full MIGRATE flow for a demo agent (rotation, funds, ENS); dry run without `--send` |
| `pnpm gate setup` / `pnpm gate pay <label> [--old] [--send]` | Mints and configures the GATE account / pays through it (simulates without `--send`) |

## Repository map
| Path | Content |
|---|---|
| `packages/core/` | `@qepoch/core`: protocol SDK (`pq`, `rotation`, `ens`, `score`, `migrate`, `gate`, `hcs`, `books`) + RADAR (`scan`, `census`), 37 tests |
| `apps/web/` | Next.js panel, `/api/preview`, `/api/scan` (x402), `/api/migrate`, `/api/gate-check`, `/api/mcp` |
| `research/`, `data/` | Dec 5 census scripts and summary |
| `docs/specs/` | Specs, plans and rules that drove the build (published as required by the event's AI rules) |
| `AI_USAGE.md` | Where and how AI tools were used |

## What existed before vs. what we built
- **Before the event:** Ale's private labs on dual signatures, a TLS probe and a migration state machine (with 32 tests). They were used **only as design reference**; nothing was copied.
- **Built during the event (Dec 5–6, 2026):** all code in this repo. That covers the census, the four protocol rules and their tests, RADAR with x402 sales and HCS books, MIGRATE with hcs:// documents and ENS records, the GATE on Bloxchain, the in-browser migration, the MCP server and the web panel. See the commit history.
- **Libraries:** `viem`, `@noble/post-quantum` (ML-DSA-65), `@ensdomains/ensjs`, `@hiero-ledger/sdk`, `@x402/*` (Hedera scheme), `@bloxchain/sdk` and `@bloxchain/contracts` (official factory, no custom contract), Next.js, vitest.

## Honest limits
- Classical signatures still authorize today’s transactions. ML-DSA-65 verifies post-quantum signatures in the application’s rotation and report flows.
- Payments, HCS publishing and on-chain demonstrations use Sepolia and Hedera testnet. RADAR can read public mainnet data, including the Base balance in the `vitalik.eth` example.
- The web GATE demo reads the account’s live state. The linked Sepolia transactions are the execution evidence. The browser migration flow generates the new ML-DSA-65 key locally.
- The census is a dated snapshot, not a live feed.

## License
[MIT](LICENSE)
