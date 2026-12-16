# Claude Code: Moonie English

Read and follow `AGENTS.md`, `CONTRIBUTING.md`, and `docs/PROJECT_STATUS.md` before working.

## Start here

```sh
npm test
npm run build
npm run validate
npm run dev
```

No dependencies need installation for the current JavaScript app. Open http://127.0.0.1:4173. Without `.env.local`, the existing question bank works; AI requests report missing configuration.

Use a `claude/<topic>` branch in your own clone/worktree. Coordinate task ownership with Codex before editing shared areas, especially `src/app.js`, `src/core.js`, and `src/server.js`.

## Next product priorities

1. Parent dashboard (compliance heatmap, skill gaps, aptitude). Sync, blind bags, sticker album and ledger are done (`src/sync.js`, `src/bags.js`).
2. Cambridge Stage 7 unit path and IELTS (CEFR) track.
3. Replace placeholder Lém SVGs with the generated artwork (asset backlog in the plan doc).

Cloudflare resources are not provisioned yet; follow `docs/SETUP-CLOUDFLARE.md` only with the owner. Keep API secrets server-side and run the checks before handing work back.
