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
    
    console.log("Upload API: File received", file.name, file.size, file.type);
    
    // Convert PDF to Image for Vision Model
    console.log("Upload API: Rendering PDF to Image...");
    const imageBase64 = await PdfService.renderPageToImage(buffer);
    
    console.log("Upload API: Calling LlmClient.extractDataWithVision...");
    const analysis = await LlmClient.extractDataWithVision(imageBase64, 'image/png');
    console.log("Upload API: Analysis complete", analysis ? "Success" : "Empty");
    
    return NextResponse.json({
      llm_analysis: analysis
    });

  } catch (error: any) {
    console.error("Upload API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
