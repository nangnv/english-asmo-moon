# Working on ASMO Quest

Read `README.md`, `docs/PROJECT_STATUS.md`, and `CONTRIBUTING.md` before changing code. These instructions apply to Codex, Claude Code, and other coding tools.

## Product

- Vietnamese-speaking Grade 6 learner on Cambridge Lower Secondary English Stage 7, long-term goal IELTS 8.0 before Grade 10. ASMO is no longer a goal.
- Use Asia/Ho_Chi_Minh calendar dates.
- Encourage effort and understanding; avoid pressure, peer rankings, or guaranteed exam results.
- Distinguish first-exposure performance from repeated practice, assisted answers, and XP.
- Label family-provided practice PDFs and AI-written questions accurately; do not call them official papers without evidence.

## Current architecture

- Browser UI: `src/index.html`, `src/style.css`, `src/home.js`, `src/lesson.js`, `src/app.js`; learning logic `src/core.js`; reward rules `src/rewards.js`; bank `src/bank.json`.
- Worker: `src/server.js` + `src/server/*.js` on Cloudflare Workers with D1 (`migrations/`), Access for family sign-in, Cron Triggers and a Telegram webhook. `scripts/bundle.mjs` generates `src/server/assets.js` (ignored by Git).
- AI: Anthropic Messages API over fetch (no dependencies), metered in D1 with a hard monthly cap.
- Do not deploy or create Cloudflare, Anthropic or Telegram resources without the owner's authorization; setup is in `docs/SETUP-CLOUDFLARE.md`.

## Checks

Run `npm test` and `npm run validate` after relevant changes. No npm install is needed for the current app. Add focused tests for scoring, authentication, persisted data, or API changes. Never call paid APIs from CI. For UI changes, check desktop/mobile and keyboard operation when browser tooling is available; state any verification limits.

## Secrets and learner data

- Never read aloud, print, commit, or put API keys in browser code, screenshots, logs, issues, or PRs.
- Local secrets belong in ignored `.env.local`; `.env.example` documents names only.
- Production secrets belong in the hosting service's secret storage.
- No real learner progress, chat transcripts, names, or account credentials in fixtures or commits.
- The API trusts only Cloudflare Access identity (ctx.access or a verified Access JWT) mapped through FAMILY_EMAILS. `LOCAL_PREVIEW=1` bypasses it and must never be set in production.
- Learner progress lives in D1 only, never in Git.

## Collaboration

- One task per branch: `codex/<topic>` or `claude/<topic>`.
- Use separate clones or Git worktrees for concurrent work. Two agents must not edit the same working directory concurrently.
- Check `git status` before edits. Preserve others' uncommitted changes; do not reset or force-push shared history.
- Pull requests describe the user-visible behavior, files involved, checks run, and remaining limits.
- Update `docs/PROJECT_STATUS.md` when a feature's actual status changes. Discussion or scaffolding is not completion.
- Do not deploy, change sharing, or create paid services merely because a branch is ready; follow the user's authorization for the current task.
