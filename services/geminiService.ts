import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface ExtractedData {
  taxBase: number | null;
  oib: string | null;
  period: string | null;
}

export const analyzeInvoice = async (base64Data: string, mimeType: string): Promise<ExtractedData> => {
  const model = 'gemini-2.5-flash';
  
  const prompt = `You are an expert OCR system for Croatian financial documents. Analyze this Booking.com invoice for a private landlord in Croatia and extract:
1.  **taxBase**: The total tax base (Porezna osnovica). This should be the sum of all taxable services, primarily the commission. Crucially, **exclude** any separate bank fees ('Naknada banke') as they are generally VAT-exempt. If both commission and bank fees are listed, only return the commission amount.
2.  **oib**: The landlord's 11-digit OIB (Osobni Identifikacijski Broj).
3.  **period**: The accounting period in MM/YYYY format.

Return ONLY a valid JSON object like this:
{ "taxBase": 150.55, "oib": "12345678901", "period": "07/2024" }

If a value is not found, return null. Do not add any text or markdown formatting before or after the JSON object.`;

  const filePart = {
    inlineData: {
      data: base64Data,
      mimeType: mimeType,
    },
  };
  
  const textPart = {
    text: prompt,
  };

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: { parts: [filePart, textPart] },
    });
    
    const jsonString = response.text.trim().replace(/```json/g, '').replace(/```/g, '');
    const data = JSON.parse(jsonString);
    
    return {
        taxBase: data.taxBase ? parseFloat(data.taxBase) : null,
        oib: data.oib || null,
        period: data.period || null
    };

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze invoice with Gemini API.");
  }
};