import { Transaction, GlobalCashOp, MarketData, Asset } from '../types';

export interface DailySnapshot {
  date: string; // YYYY-MM-DD
  
  // Equity
  holdings: Record<string, { qty: number; price: number; value: number }>; // ISIN -> Details
  investmentsValue: number; // Sum of holdings value
  
  // Cash
  cashBalance: number; // Global Cash Account
  
  // Totals
  netAssetValue: number; // Investments + Cash
  
  // Performance (Unitized)
  unitPrice: number; // The "Share Price" of the portfolio (starts at 100)
  dailyReturn: number;
}
