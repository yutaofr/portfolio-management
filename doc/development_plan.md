# Development Plan for Personal Portfolio Manager

**Target Audience**: AI Coding Assistant Agent
**Goal**: Build a Premium, Private, Local-First Portfolio Manager
**Stack**: Next.js 14+, Docker, TypeScript, JSON Storage

## Phase 1: Infrastructure & Foundation

**Objective**: Initialize the project structure and ensure the containerized environment is working.

1.  **Project Initialization**:
    - Create Next.js App (`npx create-next-app@latest` with TypeScript, Tailwind/CSS Modules, ESLint).
    - Clean up default boilerplate.
2.  **Docker Setup**:
    - Create `Dockerfile` (Node 20-alpine).
    - Create `docker-compose.yml` mounting `./data` volume.
    - **Verification**: Run `docker-compose up` and access "Hello World" on `localhost:3000`.
3.  **Utilities**:
    - Install generic dependencies: `clsx`, `lucide-react` (icons), `zod` (validation).
    - Set up customized `logger` utility.

## Phase 2: Core Data Layer

**Objective**: Implement the JSON storage engine and Domain Types.

1.  **Domain Objects**:
    - Define TypeScript Interfaces in `lib/types.ts`: `Transaction`, `Asset`, `MarketData`, `ParsingRule`.
2.  **Storage Adapter**:
    - Create `lib/storage/JsonAdapter.ts`: Generic read/write with atomic file locking (optional, or just `fs.promises`).
3.  **Repositories**:
    - Implement `TransactionRepository`: Methods for `add(tx)`, `getAll()`, `exists(id)`.
    - Implement `MarketDataRepository`: Methods for `getRange(isin, start, end)`, `optimizeFetch()`.
4.  **Seeding**:
    - Create a script to populate `./data/` with dummy data (1 Asset, 5 Transactions) to verify read/write.

## Phase 3: Financial Engine ("The Brain")

**Objective**: Implement the math for NAV and Performance.

1.  **Math Utilities**:
    - Create `lib/engine/math.ts`: `computeUnitValue`, `modifiedDietz`.
2.  **Calculator Service**:
    - Create `lib/engine/PortfolioCalculator.ts`.
    - Implement `getDailySnapshots()`: Iterates days, sums holdings \* price + cash.
3.  **Testing**:
    - **Critical**: Write Unit Tests using Jest/Vitest for `PortfolioCalculator`.
    - Scenario: Buy 10 units @ 100, Price goes to 110. NAV should be 1100.
    - Scenario: Buy 10, Price 100. Deposit 500 Cash. NAV should be 1500.

## Phase 4: Import Automation System

**Objective**: Build the PDF -> DSL -> DB pipeline.

1.  **File Upload API**:
    - Create API Route `/api/upload` accepting Multipart/form-data.
2.  **Text Extraction**:
    - Integrate `pdf-parse` to convert Buffer to String.
3.  **DSL Engine**:
    - Create `lib/importer/RuleEngine.ts`.
    - Implement logic to apply `ParsingRule` Regex to text.
4.  **LLM Connector**:
    - Create `lib/importer/LLMClient.ts`: methods to HTTP POST to `localhost:1234` (LM Studio standard port).
    - Implement `generateRuleFromText()`: Prompt engineering.

## Phase 5: UI & Dashboard Implementation

**Objective**: Create the Premium Visuals.

1.  **Layout & Shell**:
    - Create `components/layout/AppShell.tsx`: Sidebar/Navbar (Mobile responsive).
2.  **Dashboard Components**:
    - **KPI Cards**: Current NAV, YTD Return, Cash Balance.
    - **Charts**: Implement `Recharts` wrappers for "NAV History" and "Allocation Donut".
3.  **Transaction List**:
    - DataGrid component with filtering.
4.  **Import Wizard**:
    - UI Flow: Upload -> Preview Extracted Data -> Confirm/Edit -> Save.

## Phase 6: Polish & Deployment

**Objective**: Mobile optimization and final checks.

1.  **Mobile Review**:
    - Add `manifest.json` for PWA installation.
    - Verify touch targets and responsive layouts on small screens (using Chrome DevTools).
2.  **E2E Testing**:
    - Write a Playwright test: "User uploads PDF, checks Dashboard, sees updated NAV".
3.  **Documentation**:
    - Update `README.md` with: "How to run with Docker", "How to connect LM Studio".

## Execution Strategy

- The Agent should execute **one Phase at a time**.
- **Verification**: After each Phase, run the relevant tests (Unit or Manual Docker check) before moving to the next.
