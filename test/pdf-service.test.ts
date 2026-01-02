
import { describe, it, expect } from 'vitest';
import { PdfService } from '../src/lib/importer/pdf-service';
import fs from 'fs';
import path from 'path';

describe('PdfService Integration Test', () => {
    
    // Explicitly add a timeout as rendering can be slow
    it('should render the sample PDF to a base64 image', async () => {
        const samplePdfPath = path.join(process.cwd(), 'data', 'Avis_d_op__r__s_12_12_2025_iShares_NASDAQ_100_UCITS_ETF_USD_Acc_-1767391955116.pdf');
        
        if (!fs.existsSync(samplePdfPath)) {
            console.warn("Skipping test: Sample PDF not found in data directory");
            return;
        }

        const buffer = fs.readFileSync(samplePdfPath);
        
        console.log(`Analyzing PDF: ${samplePdfPath} (${buffer.length} bytes)`);
        
        try {
            const base64Image = await PdfService.renderPageToImage(buffer);
            
            expect(base64Image).toBeDefined();
            expect(base64Image.length).toBeGreaterThan(0);
            
            // Should be a base64 string
            expect(base64Image).toMatch(/^[A-Za-z0-9+/=]+$/);
            
            console.log('Successfully rendered PDF to Image (Length: ' + base64Image.length + ')');
        } catch (e) {
            console.error(e);
            throw e;
        }
    }, 10000);
});
