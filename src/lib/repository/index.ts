import { JsonAdapter } from '../storage/JsonAdapter';
import { Transaction, Asset, GlobalCashOp } from '../types';

// Singleton Instances
export const transactionStorage = new JsonAdapter<Transaction[]>('transactions.json', []);
export const assetStorage = new JsonAdapter<Record<string, Asset>>('assets.json', {});
export const cashStorage = new JsonAdapter<GlobalCashOp[]>('cash.json', []);

export const TransactionRepository = {
  async getAll(): Promise<Transaction[]> {
    return transactionStorage.read();
  },

  async add(tx: Transaction): Promise<void> {
    await transactionStorage.update((current) => {
      if (current.some(t => t.id === tx.id)) {
        throw new Error(`Transaction with ID ${tx.id} already exists.`);
      }
      return [...current, tx];
    });
  },

  async exists(id: string): Promise<boolean> {
    const all = await this.getAll();
    return all.some(t => t.id === id);
  }
};

export const AssetRepository = {
  async getAll(): Promise<Asset[]> {
    const map = await assetStorage.read();
    return Object.values(map);
  },

  async getMap(): Promise<Record<string, Asset>> {
    return assetStorage.read();
  },

  async upsert(asset: Asset): Promise<void> {
    await assetStorage.update((current) => ({
      ...current,
      [asset.isin]: asset
    }));
  }
};

export * from './ParsingRuleRepository';
