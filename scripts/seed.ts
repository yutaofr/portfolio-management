import { TransactionRepository, AssetRepository } from '../src/lib/repository/index';
import { Asset, Transaction } from '../src/lib/types';

// Mock Data
const NASDAQ_ETF: Asset = {
  isin: 'IE00B53SZB19',
  name: 'iShares Nasdaq 100',
  ticker: 'CSNDX.AS',
  type: 'Nasdaq 1x',
  currency: 'EUR'
};

const TX_1: Transaction = {
  id: 'TX-INIT-001',
  date: '2023-01-15',
  type: 'BUY',
  isin: 'IE00B53SZB19',
  qty: 10,
  price: 500.0,
  fee: 5.0,
  tax: 0,
  currency: 'EUR'
};

async function seed() {
  console.log('🌱 Seeding Data...');
  
  // 1. Assets
  await AssetRepository.upsert(NASDAQ_ETF);
  console.log('Asset created.');

  // 2. Transactions
  try {
    const exists = await TransactionRepository.exists(TX_1.id);
    if (!exists) {
      await TransactionRepository.add(TX_1);
      console.log('Transaction added.');
    } else {
      console.log('Transaction already exists.');
    }
  } catch (e) {
    console.error('Error adding transaction', e);
  }

  // 3. Verify
  const txs = await TransactionRepository.getAll();
  console.log('Current Transactions:', txs.length);
  
  const assets = await AssetRepository.getAll();
  console.log('Current Assets:', assets.length);
}

seed().catch(console.error);
