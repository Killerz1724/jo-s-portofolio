# Project Memories — Tejofolio (`jo-s-portofolio`)

This folder holds living project memory for **Tejofolio** — Tejo Rifqi Hananto's personal engineering portfolio and single-owner Admin CMS.

## Contents

| File | Purpose |
| --- | --- |
| [project-overview.md](./project-overview.md) | Project identity, active branches, exact tech stack, npm scripts, and feature summary. |
| [architecture.md](./architecture.md) | Routing pipeline, PostgreSQL/Drizzle schema, defense-in-depth auth, ImageKit uploads, UI patterns, local Docker runner, and env var names. |
| [decisions-and-pitfalls.md](./decisions-and-pitfalls.md) | Key architectural decisions, trade-offs, and resolved environment or code pitfalls. |
| [progress-log.md](./progress-log.md) | Chronological milestone history anchored to Git commits, current status, and next steps. |

## Relationship to `.agents/` and `prompt-bank/`

- **`.agents/rules/`**: Always-on and model-decision coding standards automatically loaded by Antigravity.
- **`.agents/workflows/`**: Repeatable slash-command workflows for audits, reviews, and UI improvements.
- **`prompt-bank/`**: Reusable prompt templates synchronized with the current stack.
- **`memories/`**: Living factual context — current architecture, resolved gotchas, and milestone history across sessions.

## Maintenance Guideline

Update these files whenever:
- A major feature, schema change, or deployment checkpoint is completed.
- A dependency, routing convention, or infrastructure pattern changes.
- A recurring local/production pitfall is discovered and solved.

> **Security rule**: Never record real secrets, API keys, passwords, OAuth client secrets, or personal `.env` values in this folder. Document environment variable **names** only.
