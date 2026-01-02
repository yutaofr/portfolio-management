import logger from '../logger';

const LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://host.docker.internal:1234/v1/chat/completions';

export const LlmClient = {
  async identifyFields(text: string): Promise<any> {
    const prompt = `
      You are a Financial PDF Assistant. 
      Analyze the following text extracted from a Brokerage Statement.
      Identify the specific Regex patterns to find: Transaction Date, ISIN, Price, Quantity.
      Also extract the specific values for this document.
      
      Return ONLY valid JSON:
      {
        "institution_name": "...",
        "values": { "date": "...", "isin": "..." },
        "regex_suggestions": { "date": "...", "isin": "..." }
      }
      
      TEXT:
      ${text.substring(0, 2000)} ... (truncated)
    `;

    try {
      // Note: In Docker, localhost refers to container. host.docker.internal refers to Host.
      // Need to ensure Docker Compose allows this (extra_hosts or standard in Desktop).
      
      const response = await fetch(LM_STUDIO_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: "qwen2-vl", // Or whatever is loaded
          messages: [
            { role: "system", content: "You are a helpful assistant." },
            { role: "user", content: prompt }
          ],
          temperature: 0.1
        })
      });

      if (!response.ok) {
        throw new Error(\`LLM Error: \${response.statusText}\`);
      }

      const json = await response.json();
      const content = json.choices[0].message.content;
      
      // Attempt to parse JSON from content (handling markdown blocks)
      const cleanJson = content.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '');
      return JSON.parse(cleanJson);
      
    } catch (e) {
      logger.error('LLM Inference Failed', e);
      return null;
    }
  }
};
