# Functional Business Requirements Specification

**Project Name**: Personal Portfolio Management System
**Version**: 1.1
**Status**: Revised Draft
**Author**: Senior Financial Expert
**Date**: 2026-01-02

## 1. Executive Summary

The goal is to build a personal portfolio management application that aggregates investment data from multiple sources to provide a unified view of the user's financial assets. The system emphasizes privacy (local storage), intelligent automation (Local LLM for parsing), and comprehensive performance analytics.

## 2. User Persona

**User**: Individual Investor.
**Characteristics**:

- Holds accounts across multiple institutions, specifically: **BoursoBank, Fortuneo**, and specific products like **Assurance Vie** or **PER** (e.g., **Linxea Spirit, Placement Direct**).
- Investments focused on **NASDAQ ETFs** (iShares, Amundi), including **Leveraged (X2)** variants.
- Values privacy and data ownership.
- Requires "at-a-glance" performance tracking and detailed historical analysis on Mobile and Desktop.

## 3. Core Functional Requirements

### 3.1 Data Import & Transaction Management

The system must allow the user to build their portfolio history by importing transaction records from varying PDF layouts.

- **Source Data**: PDF Statements from diverse institutions (BoursoBank, Fortuneo, Linxea, etc.).
- **Intelligent Parsing Engine**:
  - **Discovery Phase**: Use a **Local Multimodal LLM** (e.g., via Ollama or LMStudio) to analyze new PDF formats and identify data fields.
  - **Rule Generation**: The LLM outputs specific parsing rules or patterns.
  - **Execution**: These rules are plugged into a internal **DSL (Domain Specific Language)** engine to deterministically parse future documents without repeated expensive LLM calls for every line item, or using the LLM as a "driver" for the DSL.
- **Required Fields to Extract**:
  - **Account Information**: Account Name (e.g., "Linxea Spirit"), Account Number.
  - **Transaction Details**:
    - Date (YYYY-MM-DD).
    - Type: Buy, Sell.
    - Asset Info: Name, ISIN.
    - Financials:
      - Transaction Price (Unit Price).
      - Quantity (Support for fractional shares/real numbers).
      - Commission/Trading Fees.
      - Taxes paid.

### 3.2 Portfolio Position Tracking

- **Aggregation**: Holdings aggregated by ISIN.
- **Market Data Fetching**:
  - **Source**: Yahoo Finance.
  - **Scope**: Fetch **all missing historical prices** starting from the **first purchase date** of each asset. It is not sufficient to just get the latest price; the system needs the full history to calculate accurate Time-Weighted returns and Drawdowns.
- **Asset Categorization**:
  - Ability to group different ISINs into a single "Asset Type" (e.g., iShares Nasdaq + Amundi Nasdaq + Amundi Lev Nasdaq -> **"Nasdaq Strategy"**).

### 3.3 Cash Management (Simplified)

- **Single Global Cash Account**: Tracks the user's net liquid capital available for investment.
- **Operations**: Manual Entry (Date, Flow Type, Amount).
- **Integration**: Cash balance is added to Investment Value for NAV calculation.

### 3.4 Dashboard & Analytics

The dashboard is the central hub for decision making.

- **Visualizations**:
  - **NAV Trend**: Total Net Worth over time.
  - **Performance**: % Return over time (Money-Weighted).
  - **Asset Allocation**: Defined by **Asset Type** (e.g., "Nasdaq" vs "Bond" vs "Cash") rather than just individual ISINs, though drill-down should be possible.
  - **Drawdown**: Historical drawdown percentage from peak.
- **Data Granularity**:
  - Daily NAV snapshots.
  - YTD metrics calculated relative to Jan 1st of the current year.

## 4. Non-Functional Requirements

- **Privacy & Storage**:
  - **Strictly Local**: No data upload.
  - **Format**: **JSON** files for data persistence (easy to backup, read, and migrate).
- **Platform & Deployment**:
  - **Web Technology**: Responsive Web App.
  - **Mobile Ready**: Must be fully functional and optimized for deployment to **Mobile** devices (PWA or responsive design suitable for "Add to Home Screen").
- **Extensibility**: The parsing DSL must be flexible enough to accommodate new bank formats as the user opens new accounts.

## 5. Constraints & Assumptions

- **Local LLM Availability**: Assumes member has access to a machine capable of running Ollama/LMStudio for the initial parsing rule generation.
- **Currency**: Single base currency assumed for consolidation unless specific multi-currency requirements arise (defaulting to EUR based on bank list).
