# AI usage

ETHGlobal allows AI tools if their use is attributed. This file is updated as the project evolves. Every AI-assisted commit also carries a `Co-Authored-By:` trailer.

## Tools
| Tool | Used for | Files / parts |
|---|---|---|
| Claude Code (Anthropic) | Research (news, competitor and sponsor docs), the Dec 5 census scripts, specs and planning docs, repo scaffolding, code drafts, tests | `docs/specs/**`, `research/**`, scaffolding commits; see the commit trailers for the rest |
| Claude Code (Anthropic) | Protocol core (F1): dual signatures, Epoch Rotation Statement, Readiness Score, census module and their tests, from the specs in `docs/specs/`. Field names and the score formula go through team review (F1.5) | `packages/core/src/**`, `packages/core/test/**`, `packages/core/scripts/**`, `data/census-summary.json` |

## Human contributions
- Product and protocol decisions: problem framing, RADAR / MIGRATE / GATE, Q-READY records, Epoch Rotation Statement, choice of sponsors.
- Review of every spec and every commit before pushing.
- Sponsor integrations testing, wallet and account setup, third-party outreach.
- Design (logo, cover, UI direction) and the demo video, recorded and narrated with a human voice.

## Specs, prompts and planning artifacts
All planning documents used to direct the AI are published in [`docs/specs/`](docs/specs/), as required by the event rules. The agent operating rules are in [`CLAUDE.md`](CLAUDE.md).
