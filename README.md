# PortfolioAI Manager

Private, Local-First, AI-Powered Portfolio Management System.

## Features

- **Privacy First**: All data stored locally in `./data` (JSON). No cloud upload.
- **AI Import**: Extract transactions from PDF statements using Local LLM (Qwen2-VL via LM Studio).
- **Performance Tracking**: Unitized NAV calculation, Modified Dietz Returns, YTD performance.
- **Premium UI**: Responsive Dashboard built with Next.js 14 and Recharts.
- **PWA Ready**: Installable on Mobile.

## Quick Start

### 1. Prerequisites

- Docker & Docker Compose
- (Optional) LM Studio running with server enabled on port `1234`.

### 2. Run the App

```bash
docker-compose up -d
```

Access the application at [http://localhost:3000](http://localhost:3000).

### 3. Setup Local LLM (For PDF Import)

1.  Download **LM Studio**.
2.  Load a multimodal model like `Qwen2-VL-7B-Instruct`.
3.  Start the Local Server (Port 1234).
4.  Ensure `CORS` is enabled or set allowed origins.
5.  In `docker-compose.yml`, the app connects to `host.docker.internal:1234`.

## Data Management

Your data is persisted in the `./data` folder:

- `transactions.json`: Your ledger.
- `assets.json`: Asset definitions.
- `cash.json`: Global cash operations.

To backup, simply copy the `./data` folder.

## Development

```bash
# Install dependencies
npm install

# Run Dev Server
npm run dev

# Run Tests
npm run test
```
