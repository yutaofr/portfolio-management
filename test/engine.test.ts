import { describe, it, expect } from 'vitest';
import { PortfolioCalculator } from '../src/lib/engine/PortfolioCalculator';
import { Transaction, GlobalCashOp, MarketData } from '../src/lib/types';

describe('PortfolioCalculator', () => {
  const TEST_ISIN = 'US0001';
  
  const mockMarketData: Record<string, MarketData> = {
    [TEST_ISIN]: {
      isin: TEST_ISIN,
      last_updated: '2023-01-05',
      points: [
        { date: '2023-01-01', close: 100 },
        { date: '2023-01-02', close: 110 },
        { date: '2023-01-03', close: 120 }, // +10 each day
      ]
    }
  };

  it('calculates simple buy and hold growth', () => {
    const txs: Transaction[] = [
      {
        id: '1', date: '2023-01-01', type: 'BUY', isin: TEST_ISIN,
        qty: 10, price: 100, fee: 0, tax: 0, currency: 'EUR'
      }
    ];
    // No cash ops, assuming user had "invested capital" implicitly or we just track asset value
    // Note: The logic requires Cash to sum to Net Worth. If Cash is 0, Net Worth = Asset Value.
    
    const calc = new PortfolioCalculator(txs, [], mockMarketData);
    const results = calc.calculateSeries('2023-01-01', '2023-01-03');
    
    // Day 1: Bought 10 @ 100. End Value = 10 * 100 = 1000.
    // Unit Price starts at 100.
    expect(results[0].date).toBe('2023-01-01');
    expect(results[0].netAssetValue).toBe(1000);
    expect(results[0].unitPrice).toBe(100);
    
    // Day 2: Price 110. Value = 1100. Growth 10%.
    expect(results[1].date).toBe('2023-01-02');
    expect(results[1].netAssetValue).toBe(1100);
    // Unit Price should increase by 10% -> 110.
    expect(results[1].unitPrice).toBeCloseTo(110);
    
    // Day 3: Price 120. Value = 1200. Growth (1200/1100) - 1 = 9.09% 
    // Unit Price: 110 * (1200/1100) = 120.
    expect(results[2].netAssetValue).toBe(1200);
    expect(results[2].unitPrice).toBeCloseTo(120);
  });

  it('handles cash deposits correctly (Unitization)', () => {
    // Start with 0 assets, 0 cash.
    // Day 1: Deposit 1000 Cash.
    const ops: GlobalCashOp[] = [
      { id: '1', date: '2023-01-01', type: 'DEPOSIT', amount: 1000 }
    ];
    
    const calc = new PortfolioCalculator([], ops, mockMarketData);
    const results = calc.calculateSeries('2023-01-01', '2023-01-02');
    
    // Day 1: NAV = 1000. Unit Price should NOT change because default return 0 for cash?
    // Actually Logic: (PreFlow / Prev) -> Prev=0. Special case.
    expect(results[0].netAssetValue).toBe(1000);
    expect(results[0].unitPrice).toBe(100);
    
    // Day 2: Still 1000 cash. Return 0%.
    expect(results[1].netAssetValue).toBe(1000);
    expect(results[1].unitPrice).toBe(100);
  });
});
