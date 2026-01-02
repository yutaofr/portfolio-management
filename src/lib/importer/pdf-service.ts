import pdf from 'pdf-parse';

export const PdfService = {
  async extractText(buffer: Buffer): Promise<string> {
    try {
      const data = await pdf(buffer);
      return data.text;
    } catch (e) {
      console.error('PDF Extraction Error', e);
      throw new Error('Failed to parse PDF');
    }
  }
};
