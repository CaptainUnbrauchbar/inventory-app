# Inventory app (retired)

The inventory moved into `printing-queue-app` (admin section, API under `/api/admin/inventory/…`). This repository
is archived. Do not add features here; inventory work happens in printing-queue-app.

What is deployed from here is a redirect Worker for the old address:

- `src/retired.ts` – the whole behaviour as a pure function: pages are redirected to the same path in the
  printing queue app (`/` → `/inventory`), `/api/…` answers 410, `/sw.js` serves a service worker that removes
  itself. Tested in `test/retired.test.ts`.
- `src/index.ts` – the Worker entry; reads the target from the variable `MERGED_APP_URL`.
- `wrangler.jsonc` – no database, no bucket, no assets. `MERGED_APP_URL` is empty in the repo; the release
  workflow sets it from the GitHub variable of the same name.

The full app is in the Git history up to commit `4eaa579` (tag `v1.0.0` is the last stand-alone release).

Working rules: English for code, comments, docs and commit messages. `main` is protected – changes go through a
pull request with green checks. A pushed tag `v*` deploys. Before finishing a change: `npm run format:check`,
`npm run typecheck`, `npm run test`.

On Windows, start the tests from a path with an upper-case drive letter (`cd "C:/…"`); with a lower-case one
Vitest fails with "Cannot read properties of undefined (reading 'config')".
