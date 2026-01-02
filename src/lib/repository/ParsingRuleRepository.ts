import { JsonAdapter } from '../storage/JsonAdapter';
import { ParsingRule } from '../types';

export const ruleStorage = new JsonAdapter<ParsingRule[]>('parsing_rules.json', []);

export const ParsingRuleRepository = {
  async getAll(): Promise<ParsingRule[]> {
    return ruleStorage.read();
  },

  async add(rule: ParsingRule): Promise<void> {
    await ruleStorage.update((current) => {
      // Simple check to avoid exact duplicates if needed, 
      // but for now we'll allow multiple rules per institution
      return [...current, rule];
    });
  }
};
