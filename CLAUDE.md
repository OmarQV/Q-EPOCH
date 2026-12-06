# CLAUDE.md — rules for AI agents working in this repo (Q-EPOCH)


## Context
- Q-EPOCH: open protocol for post-quantum readiness of AI agents (RADAR / MIGRATE / GATE). Specs: `docs/specs/`.
- Hackathon: ETHGlobal Agentic Markets, **Classic (from scratch)** track. Deadline Sun Dec 6 2026, 12:00 EST.
- Sponsors: Hedera (testnet), ENS (Sepolia, ENSv2), Bloxchain (Sepolia).
- Talk to Omar in **Spanish**. Write code, comments, commit messages and README in **English**.

## Commit rules (hard)
1. Small, frequent commits: one logical step each, ≤ ~300 changed lines (lockfiles excluded). Never a big-bang commit.
2. Message format: `type(scope): what it does` (feat, fix, docs, test, chore, refactor). Never "wip" or "update".
3. Put scaffolding, generated code and lockfiles in separate `chore:` commits.
4. AI-assisted commits end with a `Co-Authored-By:` trailer naming the AI tool.
5. Never rewrite published history: no force-push, no rebase or squash of pushed commits, no `--date`.
6. Propose the commit (files + message) and let Omar run or approve it. Push at least every hour.

## Safety rules (hard)
- Never commit secrets. `.env` is gitignored from commit 1, and only `.env.example` (empty values) is committed. Before every commit, check the diff for keys.
- Never print private keys in the terminal, logs or chat.
- Testnets only (Sepolia, Hedera testnet). Ask Omar before any transaction, and **always** before anything on a mainnet.
- Don't commit large data (`data/raw/` is gitignored). Commit scripts plus small summaries.

## From-scratch rules (hard)
- All code in this repo is written during the event. Do not paste pre-event project code, including earlier labs. Re-implement it and declare the inspiration in the README under "What existed before vs. what we built".
- Public libraries and official starter kits are fine. Declare them in the README.

## Quality bar
- Every protocol rule (Q-READY record, Epoch Rotation Statement, Readiness Score, Gate Policy) has vitest tests.
- No hard-coded ENS names or addresses in the demo path: everything is resolved live. Contract addresses come from config or the official JSON.
- Be honest in the UI and README: "quantum-ready", never "quantum-proof". Date every census number (snapshot).
- Keep `AI_USAGE.md` updated whenever AI writes or changes a file.

## Before the final submission
Follow the checklist in `docs/specs/rules/01_REGLAS_MAESTRAS_COMMITS_Y_ENTREGA.md` §10.
