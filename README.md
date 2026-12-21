# Larkfold payments dashboard

A demo admin panel for a payments company. Larkfold is not a real company, and all
customers and transactions are invented. This is a portfolio project, not client work.

## What it does

- Shows completed volume, success rate, average payment and payments waiting for
  review, compared with the period before
- Charts completed volume per day for the last 7, 30 or 90 days
- Lists transactions with search, filters, sorting and pages
- Opens a transaction to approve, decline or refund it, and updates the totals,
  the chart and the table
- Works on phones, with the keyboard, and in light and dark mode

## Built with

Next.js, React, TypeScript, TanStack Query, Material UI, MUI X Charts and Vitest.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test
npm run lint
npm run typecheck
npm run build      # static files in out/
```

## How it works

| Folder | What is in it |
| --- | --- |
| `src/app` | Page, theme and the providers around the app |
| `src/api` | Types, pretend backend and the TanStack Query hooks |
| `src/components` | Everything on the screen |
| `src/utils` | Dates, number formats and the debounce hook |

**The backend is a pretend one.** `src/api/mockApi.ts` filters, sorts and pages the data
in the browser, with a short delay like a real server. Components only use the hooks in
`src/api/hooks.ts`, so a real API can replace that one file. Status changes are kept in
memory and reset when the page is reloaded.

**Server data and screen state are separate.** TanStack Query holds the data. `useState`
holds the filters, sorting, page and selected transaction. The filters are part of the
query key, so each combination is loaded once and then cached.

**A status change refreshes everything it affects.** After an update, the table and the
summary are marked as out of date and load again. The rules for which status can follow
which are in `src/api/statusRules.ts`. The buttons and the pretend backend both use them.

**Periods end yesterday.** Today is not over yet and would look like a drop on the chart.

**Amounts are whole cents**, to avoid rounding errors with decimals.
