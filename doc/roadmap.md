# Project Roadmap & TODOs

## 🔴 Critical Missing Pages (404s)

- [ ] **Settings Page** (`/settings`)
  - [ ] Manage Asset definitions (add new ISINs).
  - [ ] Configure "Risk Free Rate" for Sharpe calculation.
  - [ ] Backup/Export Data buttons (Download JSON).
- [ ] **Analytics Page** (`/analytics`)
  - [ ] Advanced performance metrics (Drawdown, Volatility).
  - [ ] Monthly Return Heatmap.
  - [ ] Benchmark comparison (e.g. vs S&P 500).

## 🔌 Data Integration (Un-mocking)

- [ ] **Dashboard to Engine Connection**
  - [ ] Replace `MOCK_NAV_DATA` in `page.tsx` with real data from `PortfolioCalculator`.
  - [ ] Replace `MOCK_ALLOCATION` with real holdings distribution.
  - [ ] Wire up KPI Cards (Net Worth, YTD) to the latest `DailySnapshot`.
- [ ] **Transaction List**
  - [ ] Fetch real transactions from `TransactionRepository` in `/transactions/page.tsx`.
  - [ ] Add Pagination/Sorting.

## ✨ New Features

- [ ] **Manual Entry & Management**
  - [ ] **Cash Operations**: UI to Deposit/Withdraw funds (affects Unitized NAV).
  - [ ] **Manual Transaction**: Form to add Buy/Sell records without PDF.
  - [ ] **Edit/Delete**: Ability to modify existing records in the Transaction List.
- [ ] **Market Data Engine**
  - [ ] **Price Backfill**: Logic to fetch _full history_ from Yahoo Finance (not just latest).
  - [ ] **Currency Conversion**: Handle non-EUR assets if required (Scope says EUR base, but architecture supports others).
- [x] **PDF Import Workflow**
  - [x] **Pattern Library**: Save approved LLM patterns as DSL rules for future reuse.
  - [x] **Review Screen**: Intermediate UI to correct LLM data before saving to DB.
  - [x] **Idempotency**: Prevent duplicate imports via External ID check.
- [ ] **Auth/Security** (Optional)
  - [ ] Simple PIN/Password protection.
