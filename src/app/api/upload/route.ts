import { NextRequest, NextResponse } from 'next/server';
import { PdfService } from '@/lib/importer/pdf-service';
import { LlmClient } from '@/lib/importer/llm-client';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await PdfService.extractText(buffer);
    
    // For Prototype: Directly ask LLM to parse (skip DSL lookup for now to demonstrate LLM capability)
    // In Prod: 1. Check existing DSL Rules -> 2. If match, use DSL -> 3. Else LLM
    
    const analysis = await LlmClient.identifyFields(text);
    
    return NextResponse.json({
      text_snippet: text.substring(0, 500),
      llm_analysis: analysis || "LLM Unavailable or Failed"
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
