# AI usage

ETHGlobal allows AI tools if their use is attributed. This file is updated as the project evolves. Every AI-assisted commit also carries a `Co-Authored-By:` trailer.

## Tools
| Tool | Used for | Files / parts |
|---|---|---|
| Claude Code (Anthropic) | Research (news, competitor and sponsor docs), the Dec 5 census scripts, specs and planning docs, repo scaffolding, code drafts, tests | `docs/specs/**`, `research/**`, scaffolding commits; see the commit trailers for the rest |
| Claude Code (Anthropic) | Protocol core (F1): dual signatures, Epoch Rotation Statement, Readiness Score, census module and their tests, from the specs in `docs/specs/`. Field names and the score formula go through team review (F1.5) | `packages/core/src/**`, `packages/core/test/**`, `packages/core/scripts/**`, `data/census-summary.json` |
| Claude Code (Anthropic) | F2–F4: ENS setup script, Hedera x402 scan endpoint and HCS books, hcs:// documents, MIGRATE flow and script, web app scaffold | `packages/core/src/{ens,books,scan,hcs,migrate}.ts`, `packages/core/scripts/**`, `apps/web/**` |
| Claude Code (Anthropic) | GATE (F5): Bloxchain integration from the official SDK docs, gate policy helpers and tests, the `pnpm gate` script, RADAR's gate signal | `packages/core/src/gate.ts`, `packages/core/scripts/gate.ts`, `packages/core/test/gate.test.ts`, `apps/web/lib/radar.ts` |
| Claude Code (Anthropic) | Web panel (F6): scanner animation, EN/ES copy, in-browser migrate wizard and `/api/migrate`, GATE flow demo, light theme from the team's logo | `apps/web/app/**`, `apps/web/lib/{panel,i18n}.ts*` |
| Claude Code (Anthropic) | Bloxchain builder feedback file, written from the team's feedback form answers | `FEEDBACK.md` |
| OpenAI Codex | Sourced official MCP and client brand images and integrated them into the connection drawer | `apps/web/app/components/McpPanel.tsx`, `apps/web/app/globals.css`, `apps/web/public/mcp/` |
| OpenAI Codex | Checked the README against the demo, clarified census and testnet claims, and added the existing Vitalik scan capture | `README.md`, `docs/img/vitalik-readiness-scan.png` |

The connection instructions use product identifiers from [MCP](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/favicon.svg), [Anthropic](https://www.anthropic.com/press-kit), [Claude Code](https://marketplace.visualstudio.com/items?itemName=anthropic.claude-code), [OpenAI Codex](https://marketplace.visualstudio.com/items?itemName=openai.chatgpt), [Cursor](https://cursor.com/brand), [Microsoft Visual Studio Code](https://code.visualstudio.com/brand), and [Gemini CLI](https://geminicli.com/brand-kit/). The artwork belongs to its respective owners.

## Human contributions
- Product and protocol decisions: problem framing, RADAR / MIGRATE / GATE, Q-READY records, Epoch Rotation Statement, choice of sponsors.
- Review of every spec and every commit before pushing.
- Sponsor integrations testing, wallet and account setup, third-party outreach.
- Design (logo, cover, UI direction) and the demo video, recorded and narrated with a human voice.

## Specs, prompts and planning artifacts
All planning documents used to direct the AI are published in [`docs/specs/`](docs/specs/), as required by the event rules. The agent operating rules are in [`CLAUDE.md`](CLAUDE.md).
