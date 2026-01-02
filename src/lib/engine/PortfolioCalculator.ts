import { Transaction, GlobalCashOp, MarketData } from '../types';
import { DailySnapshot } from './types';
import { FinancialMath } from './math';

export class PortfolioCalculator {
  constructor(
    private transactions: Transaction[],
    private cashOps: GlobalCashOp[],
    private marketData: Record<string, MarketData>
  ) {}

  public calculateSeries(startDate: string, endDate: string = new Date().toISOString().split('T')[0]): DailySnapshot[] {
    const snapshots: DailySnapshot[] = [];
    const dateRange = this.generateDateRange(startDate, endDate);

    // Running State
    let currentCash = 0;
    const currentHoldings: Record<string, number> = {}; // ISIN -> Qty
    let prevNav = 0;
    let currentUnitPrice = 100.0; // Start at 100

    for (const date of dateRange) {
      // 1. Process Day's Transactions (Change Quantities)
      // Assumption: Transactions happen "Start of Day" or "End of Day"? 
      // For simplified Unitization: Logic is -> 
      //    Start w/ Yesterday's Holdings -> Value at Today's Price (Unrealized) -> Calc NAV -> Update Unit Price -> Then Apply Flows/Txns
      
      // Let's refine: 
      // NAV_PreFlo = Sum(YesterdayHoldings * TodayPrice) + YesterdayCash (before today's cash ops)
      // Return = NAV_PreFlo / NAV_Yesterday_PostFlow
      
      const dayTxns = this.transactions.filter(t => t.date === date);
      const dayCashOps = this.cashOps.filter(c => c.date === date);

      // Get Prices for Today
      const prices: Record<string, number> = {};
      for (const isin of Object.keys(currentHoldings)) {
         prices[isin] = this.getPrice(isin, date);
      }
      
      // Identify NEW assets bought today (they had 0 qty yesterday, so don't contribute to return)
      // Actually standard approximation: Intraday transactions don't produce return on that day (or price is exec price). 
      // Simplified: Holdings = End of Day Holdings. 
      // Return = (NAV_Today_Before_Flows / NAV_Yesterday) - 1
      
      // Calculate "Paper Value" of holdings carried over from yesterday
      let investmentsValuePreFlow = 0;
      for (const [isin, qty] of Object.entries(currentHoldings)) {
        if (qty !== 0) {
           const price = this.getPrice(isin, date);
           investmentsValuePreFlow += qty * price;
        }
      }
      
      const navPreFlow = investmentsValuePreFlow + currentCash;
      
      // Compute Performance (step 1)
      if (prevNav > 0) {
        currentUnitPrice = FinancialMath.computeNextUnitValue(currentUnitPrice, prevNav, navPreFlow);
        // Safety check for NaN
        if (isNaN(currentUnitPrice)) currentUnitPrice = 100;
      }
      
      // Apply Flows & Txns (Update State for End of Day)
      
      // Update Holdings
      dayTxns.forEach(tx => {
        const isBuy = tx.type === 'BUY';
        const modifier = isBuy ? 1 : -1;
        currentHoldings[tx.isin] = (currentHoldings[tx.isin] || 0) + (tx.qty * modifier);
        
        // Note: Buying an asset DOES NOT reduce Global Cash automatically in our Model.
        // Step 1 Functional Reqs: "Global Cash composed ... manual manage". 
        // So Buying stock in a Brokerage is "Outside" the Global Cash visibility unless user records a Withdraw.
      });

      // Update Cash
      dayCashOps.forEach(op => {
        if (op.type === 'DEPOSIT' || op.type === 'INTEREST') currentCash += op.amount;
        if (op.type === 'WITHDRAW') currentCash -= op.amount;
      });

      // Recalculate Value at End of Day (Post Flow)
      let investmentsValuePostFlow = 0;
      const snapshotHoldings: any = {};
      
      for (const [isin, qty] of Object.entries(currentHoldings)) {
        if (qty !== 0) { // Keep very small dust? no
           const price = this.getPrice(isin, date); // Use closing price for EOD value
           investmentsValuePostFlow += qty * price;
           snapshotHoldings[isin] = { qty, price, value: qty * price };
        }
      }

      const navPostFlow = investmentsValuePostFlow + currentCash;

      snapshots.push({
        date,
        holdings: snapshotHoldings,
        investmentsValue: investmentsValuePostFlow,
        cashBalance: currentCash,
        netAssetValue: navPostFlow,
        unitPrice: currentUnitPrice,
        dailyReturn: prevNav > 0 ? (navPreFlow / prevNav) - 1 : 0
      });

      prevNav = navPostFlow;
    }

    return snapshots;
  }

  private getPrice(isin: string, date: string): number {
    const data = this.marketData[isin];
    if (!data) return 0; // Or throw?
    
    // Find exact match
    const point = data.points.find(p => p.date === date);
    if (point) return point.close;
    
    // Fallback: Find closest previous date (Forward fill)
    // Assuming points are sorted desc? or asc? Let's assume sorted ASC for now or find.
    // Optimization needed for production
    const sorted = [...data.points].sort((a,b) => a.date.localeCompare(b.date));
    const past = sorted.filter(p => p.date <= date);
    if (past.length > 0) return past[past.length - 1].close;
    
    return 0; // Not found (before IPO?)
  }

  private generateDateRange(start: string, end: string): string[] {
    const arr = [];
    const dt = new Date(start);
    const endDt = new Date(end);
    while (dt <= endDt) {
      arr.push(dt.toISOString().split('T')[0]);
      dt.setDate(dt.getDate() + 1);
    }
    return arr;
  }
}
