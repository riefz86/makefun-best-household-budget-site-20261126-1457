# HomeLedger — dossier (v2)

A household budget site for the Alvarez family, November 2026. Static files only (`app/`), no build step, no network requests: open `app/index.html` in a browser, or run `node serve.ts` and visit http://localhost:8080. State is kept in the browser's localStorage; a "Reset demo data" link in the footer restores the original month.

## Pages (all reached from the top navigation)

- **Dashboard** (`#/`): income $6,850.00, spent $5,365.69, left to spend $1,484.31, savings rate 20% ($1,400.00 moved to savings). Donut of spending by category, budget health for categories at 85%+ of plan, recent transactions, 3 upcoming bills, closest savings goal. **v2: a spending-pace strip** — $206.37 a day so far, projected month-end spending against the $5,935.00 plan, and the daily allowance left for the last 4 days.
- **Budget** (`#/budget`): 11 categories, each with planned vs spent, a progress bar, a status pill (On track / Almost there / Over budget) and an editable monthly budget. Planned total $5,935.00 of $6,850.00 income — $915.00 unallocated. Add-a-category form. **v2: each category now shows its daily allowance** — what is left per day for the last 4 days of November — and how many expenses it holds.
- **Transactions** (`#/transactions`): all 47 transactions of the month, filterable by search text, category and type, with running in/out totals. Add-transaction form (date, type, description, category, amount) and a Delete button per row. **v2: every row has an Edit button** that opens an inline edit form (date, type, description, category, amount); saving rewrites the row and recomputes every total on the site.
- **Bills** (`#/bills`): 10 recurring bills — $2,227.29 paid (7 bills), $460.00 still due (credit card $320.00, gym $45.00, piano $95.00). Each bill has a Mark paid / Mark unpaid toggle. Add-a-bill form.
- **Goals** (`#/goals`): 4 savings goals — Emergency fund $8,200/$10,000 (82%), Family vacation $1,450/$2,400 (60%), New car $3,100/$9,000 (34%), Home down payment $12,400/$25,000 (50%). Contribute buttons (+$50 / +$100 / +$250) move money in and update the bar. Add-a-goal form. **v2: an "All goals together" progress bar** ($25,150 of $46,400, 54%) and a next-milestone line per goal ("$X more to reach 75%").
- **Reports** (`#/reports`): income-vs-spending bars for Jun–Nov 2026, spending by category with share of total, four written insights (biggest expense, daily average, housing share, tightest category), and a month-by-month table. **v2: the month-by-month table has a "Spent vs last month" column** (Nov is −3% against Oct) plus a one-line November-vs-October comparison under it.

## Figures (computed live from the transaction rows, not hard-coded)

Income $6,850.00 (2 × $2,700.00 salary, $640.00 + $750.00 freelance, $42.00 interest, $18.00 refund). Biggest category: Housing $1,850.00; biggest single expense: Rent $1,850.00 on Nov 1. Average day: $206.37 spent.

## Files

- `app/index.html` — shell, navigation, footer.
- `app/style.css` — design system (system fonts only).
- `app/data.js` — seed data for November 2026 + localStorage store and totals.
- `app/charts.js` — SVG donut and bar-chart builders.
- `app/views.js` — one render function per page.
- `app/main.js` — hash router and event wiring.
- `main.ts` — entry program: copies `app/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — tiny static server for local testing.
- `screenshots/` — 4 real renders: dashboard, budget, transactions (1280×800) and dashboard on a phone (390×844).
- `shots.json` — which view each screenshot shows.

## Verification (local, 29 Nov 2026, v2)

- Served with `node serve.ts`, opened in Playwright Chromium at desktop 1280×800 and phone 390×844; all six pages render.
- Every control exercised: add + edit + delete transaction, edit a category budget, add a category, filter + search transactions, mark a bill paid and unpaid, add a bill, contribute to a goal, add a goal, reset demo data. Totals update after each change. New in v2: spending-pace strip on the dashboard, daily allowance per budget category, transaction edit form, next-milestone line per goal, and the spent-vs-last-month column in reports.
- No network requests: the page loads only its own files (checked with a request listener).
- `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/app`, `out/screenshots` and `out/dossier.json` (see `dossier.json`, built by `buildDossier`).
