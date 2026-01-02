import { ParsingRule, Transaction } from '../types';

export const DslEngine = {
  applyRule(text: string, rule: ParsingRule): Partial<Transaction>[] {
    const findings: Partial<Transaction>[] = [];
    
    // Simple Strategy: Identify blocks or lines?
    // Requirement 3.1: "Rule Generation... specific parsing rules".
    // Let's assume the Rule defines a Regex for specific fields.
    // However, finding logic can be complex (Line by Line vs Full Text).
    
    // Impl 1: Simple Regex extraction for one-off values (Assumption: 1 PDF = 1 Txn or List?)
    // If List, we need a "Transaction Row Selector".
    // For MVP/Proto: Let's assume 1 PDF has 1 Transaction (common for Contract Notes) OR
    // we use a Global Regex with 'g' flag.
    
    const dateRegex = new RegExp(rule.field_map.date.regex, 'i');
    const isinRegex = new RegExp(rule.field_map.isin.regex, 'i');
    
    // Example: "Date: 2023-01-01"
    const dateMatch = text.match(dateRegex);
    const isinMatch = text.match(isinRegex);
    
    if (dateMatch && isinMatch) {
       // Check if there are multiple? 
       // For now, return single found object
       findings.push({
         date: dateMatch[1], // Capture group 1
         isin: isinMatch[1],
         type: 'BUY', // Default/Logic needed
         currency: 'EUR' // Default
       });
    }
    
    return findings;
  }
};
