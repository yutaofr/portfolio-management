import { NextRequest, NextResponse } from 'next/server';
import { ParsingRuleRepository } from '@/lib/repository';
import { ParsingRule } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const rule = await req.json() as ParsingRule;

    if (!rule.institution || !rule.field_map) {
      return NextResponse.json({ error: "Invalid Rule Format" }, { status: 400 });
    }

    await ParsingRuleRepository.add(rule);

    return NextResponse.json({ success: true, id: rule.id }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
