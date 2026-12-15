# Ledger

Personal finances in the browser: income, expenses, budgets and charts. An independent portfolio project: a short, working demo application, not a commercial product.

**Live demo:** https://nastiano.github.io/ledger-finance-mvp/
Published with GitHub Pages; the latest deployment finished successfully on 2026-12-15. Data mode of the published demo: No backend; data stays in the visitor's browser (IndexedDB).

## Purpose

Shows local-first persistence with IndexedDB and accessible data visualisation, with no server involved.

## Key features

- Income and expense entries in Chilean pesos (CLP) with categories; add, edit and delete.
- Periods: a month (with previous/next), the last 3 months, a year or a custom range.
- Totals and a running balance, shown account-book style.
- Monthly budgets per category, with the amount left or over.
- Charts: income vs expenses for 6 months (with a table view) and spending by category.
- Search, category filter and CSV export; English and Spanish.

## Screenshot

![Ledger demo](docs/screenshot.webp)

## Technology stack

- React 19, TypeScript, Vite
- Tailwind CSS 4
- IndexedDB via `idb`
- Recharts
- TanStack Query

## Architecture overview

- `src/lib/store.ts` wraps IndexedDB; the first visit loads six months of invented example figures.
- Pure functions in `src/lib/ledger.ts` compute totals, series and budgets, and are unit-tested.

## Requirements

- Node.js 22 or newer and npm
- For end-to-end tests: Playwright's Chromium (`npx playwright install chromium`)

## Installation

```bash
git clone https://github.com/Nastiano/ledger-finance-mvp.git
cd ledger-finance-mvp
npm ci
```

## Local development

```bash
npm run dev          # http://localhost:5173/ledger-finance-mvp/
```

## Environment variables

None. The app has no backend and reads no environment variables.

## Backend configuration

None by design.

## Database configuration

None on a server. Data is stored in the browser with IndexedDB (database `ledger`).

## Testing

```bash
npm run lint && npm run typecheck
npm test             # unit and component tests (Vitest)
npm run build && npm run test:e2e   # Playwright on desktop, tablet and phone
```

The GitHub Actions workflow runs lint, type checks and unit tests before every deployment.

## Production build

```bash
npm run build        # output in dist/, base path /ledger-finance-mvp/
npm run preview
```

## Deployment

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main` (Settings → Pages → Source: **GitHub Actions**). Routes use the URL hash, so refreshing any page works on Pages without a server.

## Known limitations

- Data stays in one browser on one device; clearing site data deletes it.
- One currency (CLP).

## Future improvements

- Export and import a backup file
- Recurring entries
- Optional sync between devices

## License

MIT, see [LICENSE](LICENSE). Third-party packages, fonts and icons keep their own licences: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
