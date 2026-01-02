# Technical System & Data Architecture

**Project**: Personal Portfolio Management System
**Version**: 1.2
**Status**: Revised Draft
**Target Audience**: Developers / AI Coding Agents
**Basis**: Functional Architecture v1.1

## 1. Technology Stack Selection

To meet the requirements of "Industry Standard", "Hot", "Docker-based", and "Premium Aesthetics", the following stack is selected:

### 1.1 Core Framework

- **Framework**: **Next.js (App Router)**.
  - _Rationale_: De-facto industry standard for React applications. Provides a unified environment for the **Frontend** (UI) and **Backend** (API Routes for interactions with the FileSystem and LLM).
  - _Language_: **TypeScript** (Strict Mode).

### 1.2 Frontend (UI/UX)

- **Library**: React 19 (via Next.js).
- **Styling**: **CSS Modules** with PostCSS.
  - _Rationale_: Modular, standard, performance-oriented. Allows specific "Premium" customization without the generic look of utility classes (unless configured heavily).
- **Charts**: **Recharts**.
  - _Rationale_: Most popular, composable, SVG-based charting library for React. Highly customizable for "Premium" visuals.
- **State Management**: **Zustand**.
  - _Rationale_: Lightweight, "hottest" modern alternative to Redux/Context for simple global state (e.g., loaded Portfolio data).

### 1.3 Backend (Services)

- **Runtime**: Node.js (LTS).
- **PDF Processing**: `pdf-parse` (for text extraction) + Custom Regex DSL Engine.
- **External API Client**: Native `fetch` for Yahoo Finance.
- **AI/LLM Client**: Direct REST calls to **LM Studio** Local Server (OpenAI-compatible API).
  - **Recommended Model**: **Qwen2-VL** (Vision-Language).
  - _Rationale_: Currently a "Defacto" choice for local OCR and document understanding. It outperforms standard text-only models in understanding layout-dependent data in PDFs.

### 1.4 Infrastructure & Operations

- **Containerization**: **Docker**.
  - _Setup_: Multi-stage `Dockerfile` (Build -> Runner).
  - _Orchestration_: `docker-compose.yml`. Maps local host directory `./data` to container `/app/data` for persistence.

## 2. System Architecture Diagram (C4 Container)

```mermaid
graph TB
    subgraph HostMachine [Host Machine]
        User[User / Mobile Browser]
        Browser[Desktop Browser]
        LMStudio[LM Studio Service]
        F[JSON Data Files]
    end

    subgraph DockerContainer [Docker Container]
        subgraph NextApp [Next.js App]
            UI[React Frontend Client]
            API[Next.js API Server]

            subgraph CoreEngines [Core Engines]
                Parser[PDF Parsing Engine]
                Calc[Financial Math Engine]
                Store[JSON Storage Adapter]
            end
        end
    end

    User -->|HTTP/LAN| UI
    Browser -->|HTTP/localhost| UI
    UI -->|React Server Actions| API
    API --> Parser
    API --> Calc
    API --> Store
    Store -->|Read/Write| F
    Parser -->|Inference Req| LMStudio
    API -->|Fetch Quotes| Yahoo[Yahoo Finance API]
```

## 3. Data Architecture (Physical Schema)

Data will be stored in a `./data` directory mapped to the container. The format is **JSON**.

### 3.1 File Structure

```text
/data
  ├── transactions.json    # The core ledger
  ├── artifacts.json       # Asset Metadata (Names, Tickers, Grouping)
  ├── market_data.json     # Historical Prices Cache
  ├── parsing_rules.json   # Saved DSL rules for banks
  └── settings.json        # User preferences (Cash balance, etc.)
```

### 3.2 JSON Schemas

**1. `transactions.json`**

```json
[
  {
    "id": "TX-12345-REF", // Unique from PDF
    "date": "2025-01-01",
    "type": "BUY",
    "isin": "IE00B53SZB19",
    "qty": 12.5,
    "price": 105.2,
    "fee": 2.5,
    "tax": 0.0,
    "currency": "EUR",
    "source_file": "2025-01_Statement.pdf"
  }
]
```

**2. `artifacts.json` (Assets)**

```json
{
  "IE00B53SZB19": {
    "name": "iShares Nasdaq 100",
    "ticker": "CSNDX.AS",
    "type": "Nasdaq 1x",
    "first_buy_date": "2023-01-15"
  }
}
```

**3. `parsing_rules.json`**

```json
[
  {
    "institution": "BoursoBank",
    "match_signature": "Banque Boursorama",
    "field_map": {
      "date": {
        "regex": "Date d'exécution : (\\d{2}/\\d{2}/\\d{4})",
        "format": "DD/MM/YYYY"
      },
      "isin": { "regex": "ISIN : ([A-Z0-9]{12})" },
      "txn_row_selector": "TABLE_START_MARKER ... TABLE_END_MARKER"
    }
  }
]
```

## 4. Component Design (Internal Logic)

### 4.1 Portfolio Calculation Engine (The "Brain")

Located in `lib/engine`. Pure TypeScript functions.

- `calculateDailyNAV(transactions: Tx[], prices: MarketData[])`: Returns `DaySnapshot[]`.
- `computeTWR(dailyNavs: DaySnapshot[])`: Returns Time-Weighted Return series.
- **Optimization**: Computed snapshots can be cached in memory while the app is running.

### 4.2 Data Repository Layer

Located in `lib/repository`.

- `TransactionRepository`: Handles idempotency checks (prevent duplicates by ID).
- `MarketDataRepository`: Smart fetching. Checks `market_data.json` for existing range for ISIN. If explicitly missing dates exist between `FirstBuy` and `Today`, fetches _only_ that slice from Yahoo and appends to JSON.

### 4.3 Importer Service

Located in `lib/importer`.

- **Level 1**: Text Extraction (PDF -> String).
- **Level 2**: Signature Matching (Does String match known Bank?).
- **Level 3**: DSL Execution (Extract Transactions).
- **Fallback**: If L2 fails, Invoke **LM Studio** with **Qwen2-VL** handling the image/text context -> "Identify the Date, ISIN, Price, and TransID fields" -> Generate Regex Rule.

## 5. Development Workflow

1.  **Environment**: Dev Container (defined in `.devcontainer` and `docker-compose.yml`).
2.  **Commands**:
    - `npm run dev`: Starts Next.js dev server.
    - `npm run test`: Jest/Vitest for math logic.
    - `npm run build`: Production build.
3.  **CI/CD**: Local pre-commit hooks (Husky) to run tests/lint.

## 6. Security Considerations

- **Local Only**: The API routes explicitly bind to local interfaces or require a simple Token if exposed on LAN (optional feature for Mobile security).
- **Input Validation**: Zod used for all JSON parsing and API inputs.
