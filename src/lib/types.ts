export type TransactionType = 'BUY' | 'SELL';

export interface Transaction {
  id: string; // Unique ID from PDF (External ID)
  date: string; // YYYY-MM-DD
  type: TransactionType;
  isin: string;
  qty: number; // Positive
  price: number; // Unit price
  fee: number; // Total fee
  tax: number; // Total tax
  currency: string;
  source_file?: string;
  created_at?: string; // System timestamp
}

export type AssetType = 'Nasdaq 1x' | 'Nasdaq 2x' | 'World' | 'Other';

export interface Asset {
  isin: string;
  name: string;
  ticker: string; // Yahoo Ticker
  type: AssetType;
  currency: string;
  first_buy_date?: string;
}

export interface MarketDataPoint {
  date: string;
  close: number;
}

export interface MarketData {
  isin: string;
  points: MarketDataPoint[];
  last_updated: string;
}

export interface ParsingRule {
  id: string;
  institution: string;
  signature: string; // Regex or string to match in PDF text
  field_map: {
    date: { regex: string; format?: string };
    isin: { regex: string };
    price: { regex: string };
    qty: { regex: string };
    tx_id: { regex: string };
    // Add more as needed
  };
}

export interface GlobalCashOp {
  id: string;
  date: string;
  type: 'DEPOSIT' | 'WITHDRAW' | 'INTEREST';
  amount: number;
  note?: string;
}
