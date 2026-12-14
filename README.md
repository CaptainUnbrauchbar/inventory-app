# Inventory app (retired)

The workshop inventory that lived here – parts, storage locations and filament spools – has moved into
[printing-queue-app](https://github.com/CaptainUnbrauchbar/printing-queue-app), where it is a section for admins.
This repository is archived and no longer developed.

## What is left

A tiny Cloudflare Worker that keeps the old address useful:

| Request to the old address | Answer |
| --- | --- |
| A page, for example `/item/7` from a printed QR label | Redirect to the same path in the printing queue app; the start page goes to `/inventory` |
| `/api/…` | `410 Gone` with the new place of the API |
| `/sw.js` | A service worker that removes itself and clears its caches, so installed copies of the old app stop showing it |

The target is the variable `MERGED_APP_URL`; the release workflow takes it from the GitHub variable of the same
name.

## Where the app went

- The code, with its Git history, is in printing-queue-app in the folders named `inventory`.
- The last version of the stand-alone app is the tag [`v1.0.0`](https://github.com/CaptainUnbrauchbar/inventory-app/tree/v1.0.0);
  the bilingual version that was merged is commit `4eaa579`. Its plan and documentation are in the history of this
  repository (`docs/`).
- The data moved through the JSON export of the old app and the import of the new one. The photos stayed in their
  R2 bucket, which the printing queue app now uses.

## Commands

```bash
npm install
npm run typecheck
npm run test
npm run format:check
```

A pushed tag `v*` deploys the Worker (`.github/workflows/release.yml`).

## License

[MIT](LICENSE) © 2026 Florian Frankreiter
