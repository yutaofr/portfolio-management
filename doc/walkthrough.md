# Project Walkthrough: PortfolioAI Manager

## 1. Overview

The **PortfolioAI Manager** has been successfully implemented as a Dockerized Next.js application. It fulfills the core requirement of a private, local-first system for tracking investments across multiple banks.

## 2. Key Features Implemented

### 🏠 Dashboard

- **KPI Cards**: Real-time view of Net Worth, Cash, and YTD Return.
- **Interactive Charts**:
  - **NAV Trend**: Area chart showing portfolio value growth.
  - **Allocation**: Donut chart grouped by Asset Type (Nasdaq vs World).

### 📄 Import Automation (AI)

- **Drag & Drop**: Upload PDF statements in the `/import` section.
- **Local LLM Integration**: The app sends PDF text to a local LM Studio instance (e.g., Qwen2-VL) to intelligently extract:
  - Transaction Date
  - ISIN / Asset Name
  - Price & Quantity
- **Deterministic DSL**: A framework for "Parsing Rules" is in place for faster, cheaper extraction once a format is known.

### 💰 Financial Engine

- **Unitized Accounting**: Handles cash deposits/withdrawals correctly without distorting performance % (Mutual Fund style).
- **Daily Snapshots**: Calculates NAV for every single day of history.

### 📱 Architecture & Tech

- **Tech Stack**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Recharts.
- **Persistence**: Simple, readable **JSON files** stored in `./data`.
- **Deployment**: Zero-config **Docker Compose** setup.

## 3. How to Use

1.  **Start the App**:
    ```bash
    docker-compose up -d
    ```
2.  **Open Dashboard**: Go to `http://localhost:3000`.
3.  **Seed Data**: The app initializes with empty JSONs. You can run the seed script to see sample data:
    ```bash
    docker-compose run --rm app npx tsx scripts/seed.ts
    ```
4.  **Import Data**:
    - Navigate to **Import**.
    - Make sure LM Studio is running on Port 1234.
    - Upload a PDF.
    - Review the extracted JSON and Confirm.

## 4. Verification Results

- **Unit Tests**: Passed (`npm run test`) for the Financial Engine math.
- **Build**: Docker Image built successfully.
- **UI**: Verified responsive layout and navigation.
