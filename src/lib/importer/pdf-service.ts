
// @ts-ignore
import pdf2img from 'pdf-img-convert';

export const PdfService = {
  /**
   * Renders the first page of a PDF buffer to a Base64 PNG image.
   */
  async renderPageToImage(buffer: Buffer): Promise<string> {
    // Render first page only (page_numbers: [1])
    // output as base64 encoded string
    const outputImages = await pdf2img.convert(buffer, {
      page_numbers: [1],
      base64: true
    });

    if (outputImages.length > 0) {
      // pdf-img-convert returns full base64 string or buffer
      // When base64: true, it returns array of strings
      return outputImages[0] as string;
    }
    
    throw new Error("Failed to render PDF page to image");
  }
};
