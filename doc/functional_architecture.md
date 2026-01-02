# Functional Business & Data Architecture Design

**Project**: Personal Portfolio Management System
**Version**: 1.1
**Status**: Revised Draft
**Target Audience**: Software System Architect
**Basis**: Functional Requirements v1.1

## 1. Business Data Architecture (Logical Model)

This section defines the logical entities and their relationships required to support the business processes.

### 1.1 Core Entities

#### **1. Transaction (The Atomic Truth)**

Represents a single event in a bank/brokerage account.

- **ID**: **External Transaction ID**. This is extracted directly from the PDF (e.g., "Reference: 123456"). Must be unique in the system. Attempts to import the same ID again will be rejected/ignored to prevent duplicates.
- **Date**: Transaction execution date (YYYY-MM-DD).
- **Type**: Enum (`BUY`, `SELL`). _Note: All assets are Accumulating (ACC) ETFs, so dividends are not handled/expected._
- **Asset**: Reference to `Asset(ISIN)`.
- **Quantity**: Decimal (Signed? Positive for Buy, Negative for Sell).
- **Price**: Unit price in transaction currency.
- **Fees**: Total commission/cost.
- **Taxes**: Tax amount withheld.
- **AccountID**: Source account identifier (e.g., "Bourso-PEA").
- **RawSource**: Link to original filename/content for audit.

#### **2. Global Cash Operation**

Represents flows into/out of the "System" (Net Worth).

- **Date**: YYYY-MM-DD.
- **Type**: Enum (`DEPOSIT`, `WITHDRAW`, `INTEREST`).
- **Amount**: Positive value. _Logic_: Deposit = +Cash, Withdraw = -Cash.

#### **3. Asset Reference**

Master data for tradable instruments.

- **ISIN**: Primary Key (e.g., IE00B53SZB19).
- **Ticker**: Yahoo Finance Symbol (e.g., CNDX.AS).
- **Name**: Human readable name.
- **AssetType**: Grouping key. **Strict Separation of Leverage**.
  - _Examples_: "Nasdaq", "Nasdaq 2x", "World", "World 2x".
- **Currency**: Trading currency.

#### **4. Market Data (TimeSeries)**

Historical pricing for valuation.

- **ISIN**: FK to Asset.
- **Date**: YYYY-MM-DD.
- **ClosePrice**: Adjusted close price.

#### **5. Parsing Rule (DSL)**

Configuration for extracting data from specific document formats.

- **Institution_ID**: (e.g., "BoursoBank").
- **Pattern_Signature**: Regex or Keywords to identify this format.
- **Extraction_Logic**: JSON structure defining how to find Date, ISIN, Price, Transaction ID, etc.

### 1.2 Data Relationships

```mermaid
erDiagram
    ASSET ||--o{ TRANSACTION : "traded in"
    ASSET ||--o{ MARKET_DATA : "priced by"
    ACCOUNT ||--o{ TRANSACTION : "contains"
    ASSET_TYPE ||--o{ ASSET : "categorizes"

    TRANSACTION {
        string external_id "PK - From PDF"
        string date
        enum type
        decimal quantity
        decimal price
        decimal fees
        decimal taxes
        string source_pdf
    }

    GLOBAL_CASH_OP {
        string date
        enum type
        decimal amount
    }
```

## 2. Business Process Flows

### 2.1 Intelligent Import Workflow (The "LLM-DSL" Cycle)

This process ensures sustainable automation.

```mermaid
graph TD
    A[User Uploads PDF] --> B{Known Format?}
    B -- Yes --> C[Apply DSL Rule]
    B -- No --> D[Invoke Local Multimodal LLM]
    D --> E[Analyze Document Structure]
    E --> F[Generate Parsing DSL JSON]
    F --> G[User Verifies Rule]
    G --> H[Save Rule to Library]
    H --> C
    C --> I[Extract Raw Transactions]
    I --> J[Check Unique IDs]
    J --> K[Validate Data Types]
    K --> L[User Review/Correction]
    L --> M[Commit to Database]
```

### 2.2 Portfolio Valuation & Update Workflow

Triggered manually or on app open.

1.  **Load History**: Fetch all `Transactions` and `CashOperations`.
2.  **Resolve Scope**: Identify all unique `ISINs` with non-zero cumulative balance.
3.  **Gap Analysis**: Check local `MarketData` vs Current Date for each ISIN.
4.  **Fetch**: Query Yahoo Finance for missing ranges (Start: Last_Recorded_Date or First_Buy_Date).
5.  **Compute**: Run Calculation Engine (see Sec 3).
6.  **Persist**: Save new Prices and computed daily Snapshots (optional, for caching).

## 3. Mathematical Algorithms & Calculations

### 3.1 Daily Position Reconstruction

To chart trends, we need the state of the portfolio on _every single day_.

For each day $d$ from $T_{start}$ to $T_{today}$:

1.  **Holdings($i, d$)**: Sum of quantities of asset $i$ from transactions where $Date \le d$.
2.  **Cash($d$)**: Sum of (Deposits - Withdrawals + Interests) where $Date \le d$.
    - _Note_: Brokerage transaction costs (Fees/Price) are "sunk costs" that effectively reduce net worth _if_ we tracked brokerage cash. Since we ignore brokerage cash, **Purchase Cost** is the cash outflow.
    - _Refined Cash Logic_:
      - We need to deduce "Invested Capital".
      - Global Cash Account is the "Uninvested" reservoir.
      - Buying an asset _doesn't_ reduce Global Cash automatically (unless user logs a "Withdraw from Cash" -> "Deposit to Broker").
      - **Requirement Check**: User said "Global Cash ... by me free manually managed". This implies the "Cash" bucket is standalone. The "Portfolio Value" is $Sum(Holdings \times Price) + GlobalCash$.

### 3.2 Performance Metrics

#### **Net Asset Value (NAV)**

$$ NAV*d = \text{GlobalCash}\_d + \sum*{i \in Assets} (\text{Holdings}_{i,d} \times \text{Price}_{i,d}) $$

#### **Return Calculation (Money-Weighted / Modified Dietz)**

Since there are external flows (Deposits/Withdrawals to Global Cash), simple $\%$ change is misleading. We need a metric that accounts for flows.

**Modified Dietz Method (Approximation for Period)**:
$$ R = \frac{NAV*{end} - NAV*{start} - F}{NAV\_{start} + \sum (F_t \times W_t)} $$
Where:

- $F$: Net flows (Deposits - Withdrawals).
- $F_t$: Flow on day $t$.
- $W_t$: Time weight $\frac{T - t}{T}$.

**Simplified "Unitized" Approach (Share Class Method)**:

- Treat the portfolio like a Mutual Fund.
- Start with 1000 "Shares" at price 1.0.
- New Deposit = Buy more "Shares" of the portfolio at current NAV/Share.
- Withdrawal = Sell "Shares".
- Performance Chart = Plot of the "NAV per Share" over time.
- _Recommending this approach for the Architect as it handles flows most robustly for "Percentage Performance" charts._

### 3.3 Drawdown

$$ \text{Drawdown}_d = \frac{NAV_{\text{per*share}, d} - \text{Peak}*{d}}{\text{Peak}_{d}} $$
Where $\text{Peak}\_d = \max(NAV_{\text{per_share}, 0...d})$.

## 4. Functional Components

1.  **Importer Module**: Handles File I/O, LLM Client (Ollama API), DSL Parser, **Idempotency Check** (Unique ID).
2.  **Storage Manager**: Abstraction layer over JSON files. Ensures atomic writes.
3.  **Market Data Connector**: Interface to Yahoo Finance API. Handles rate limiting and mapping (ISIN <-> Ticker).
4.  **Math Engine**: "Pure" functions taking History + Prices -> Returning TimeSeries (NAV, Returns).
5.  **UI Controller**: State management (React/Context), invoking Engine, formatting data for Charts.
