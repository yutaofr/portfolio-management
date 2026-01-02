"use client";

import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Mock Data
const TRANSACTIONS = [
  { id: '1', date: '2025-01-01', type: 'BUY', isin: 'IE00B53SZB19', name: 'iShares Nasdaq 100', qty: 10, price: 500, total: 5000 },
  { id: '2', date: '2025-01-15', type: 'BUY', isin: 'IE00B53SZB19', name: 'iShares Nasdaq 100', qty: 5, price: 510, total: 2550 },
  { id: '3', date: '2025-02-01', type: 'SELL', isin: 'IE00B53SZB19', name: 'iShares Nasdaq 100', qty: 2, price: 550, total: 1100 },
];

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Asset</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {TRANSACTIONS.map((tx) => (
              <TableRow key={tx.id}>
                <TableCell>{tx.date}</TableCell>
                <TableCell>
                  <Badge variant={tx.type === 'BUY' ? 'default' : 'secondary'} className={tx.type === 'BUY' ? 'bg-green-100 text-green-800 hover:bg-green-100' : 'bg-red-100 text-red-800 hover:bg-red-100'}>
                    {tx.type}
                  </Badge>
                </TableCell>
                <TableCell>
                    <div className="flex flex-col">
                        <span className="font-medium">{tx.name}</span>
                        <span className="text-xs text-gray-500">{tx.isin}</span>
                    </div>
                </TableCell>
                <TableCell className="text-right">{tx.qty.toFixed(2)}</TableCell>
                <TableCell className="text-right">€{tx.price.toFixed(2)}</TableCell>
                <TableCell className="text-right">€{tx.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
