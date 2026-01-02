import { NextRequest, NextResponse } from 'next/server';
import { TransactionRepository } from '@/lib/repository';
import { Transaction } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const tx = await req.json() as Transaction;

    // 1. Validation (Basic)
    if (!tx.id || !tx.isin || !tx.date || tx.qty === undefined || tx.price === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 2. Idempotency Check
    const exists = await TransactionRepository.exists(tx.id);
    if (exists) {
      return NextResponse.json(
        { error: `Transaction with ID ${tx.id} already exists.` },
        { status: 409 }
      );
    }

    // 3. Save
    await TransactionRepository.add(tx);

    return NextResponse.json({ success: true, id: tx.id }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
