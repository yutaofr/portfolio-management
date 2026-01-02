import logger from '../logger';

const LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://host.docker.internal:1234/v1/chat/completions';

export const LlmClient = {
  async extractDataWithVision(fileBase64: string, mimeType = 'application/pdf'): Promise<any> {
    const prompt = `
      You are a Financial Data Extraction Agent.
      Analyze the attached bank statement file.
      Extract the following fields into a strictly VALID JSON object:
      {
        "institution_name": "Name of Bank",
        "values": {
          "date": "YYYY-MM-DD",
          "isin": "US0000000000 (or similar)",
          "name": "Asset Name",
          "qty": 10.5,
          "price": 100.25,
          "currency": "EUR",
          "fees": 2.50,
          "tx_id": "Transaction Reference ID"
        }
      }
      Do not include markdown formatting (like \`\`\`json). Just the raw JSON.
    `;

    try {
      console.log(`LLM Client: POST to ${LM_STUDIO_URL} with model zai-org/glm-4.6v-flash`);
      const response = await fetch(LM_STUDIO_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: "zai-org/glm-4.6v-flash", // User specified model
          messages: [
            { 
              role: "user", 
              content: [
                { type: "text", text: prompt },
                { 
                  type: "image_url", 
                  image_url: { 
                    url: `data:${mimeType};base64,${fileBase64}` 
                  } 
                }
              ] 
            }
          ],
          temperature: 0.1,
          max_tokens: 1000
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("LLM Error Body:", errorText);
        throw new Error(`LLM Error: ${response.status} ${response.statusText} - ${errorText.substring(0, 200)}`);
      }

      const json = await response.json();
      const content = json.choices[0].message.content;
      
      // Robust JSON extraction: 
      // 1. Remove <think> blocks if present
      const withoutThink = content.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      
      // 2. Extract content between first '{' and last '}'
      const jsonMatch = withoutThink.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error("No JSON found in LLM response:", content);
        throw new Error("Could not parse transaction data from LLM response");
      }
      
      return JSON.parse(jsonMatch[0]);
      
    } catch (e) {
      logger.error('LLM Inference Failed', e);
      throw e;
    }
  }
};
