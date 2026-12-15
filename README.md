# Ledger — personal finance demo

Project 05 of [Ignacio Hormazabal's portfolio](https://nastiano.github.io/work/ledger/). A short, working demo: it is not a commercial product.

## What it does

- Income and expense entries in Chilean pesos (CLP) with categories; add, edit, delete
- Periods: a month (with previous/next), the last 3 months, a year, or a custom date range
- Totals for the period and the running balance, shown account-book style
- Monthly budgets per expense category, with remaining or over-budget amounts
- Charts: income vs expenses for the last 6 months (with a table view) and spending by category
- Search, category filter and CSV export of what is on screen (UTF-8 with BOM, signed amounts)
- English and Spanish interface

## Where the data lives

Only in the visitor's browser, in **IndexedDB**. There is no server, no account and no bank connection; nothing is sent anywhere. The first visit loads six months of invented example figures; **Reset demo** restores them. Clearing the browser's site data deletes everything.

## Development

```bash
npm ci
npm run dev          # http://localhost:4178
npm run lint && npm run typecheck
npm test             # unit + component tests (Vitest, fake-indexeddb)
npm run test:e2e     # Playwright: desktop, tablet, phone
```

Stack: React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query, idb, Recharts.

## Licence

MIT — see [LICENSE](LICENSE). Demo data and illustrations in this repository are invented.
