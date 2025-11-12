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
  supplierName: string | null;
  supplierVatId: string | null;
  supplierCountry: string | null;
  taxpayerName: string | null;
}

export const analyzeInvoice = async (base64Data: string, mimeType: string): Promise<ExtractedData> => {
  const model = 'gemini-2.5-flash';
  
  const prompt = `You are a specialized AI assistant for processing financial documents for Croatian private landlords. Your task is to analyze the provided Booking.com invoice image and extract specific information.

**Instructions:**
1.  **Find the Tax Base (\`taxBase\`):**
    *   Locate the total commission amount, which is the VAT tax base ('Porezna osnovica').
    *   This is the amount Booking.com charges for their service.
    *   **CRITICAL:** You MUST exclude any separate bank fees ('Naknada banke' / 'Bank fee'). These fees are not part of the tax base for the commission.
    *   The value must be a number (e.g., 150.55).

2.  **Find the OIB (\`oib\`):**
    *   Locate the landlord's 11-digit Personal Identification Number ('Osobni Identifikacijski Broj').
    *   It must be a string of exactly 11 digits.

3.  **Find the Period (\`period\`):**
    *   Locate the invoice period.
    *   Format it as 'MM/YYYY' (e.g., '07/2024').
    
4.  **Find Supplier Information:**
    *   **Supplier Name (\`supplierName\`):** Extract the full name of the service provider (e.g., "Booking.com B.V.").
    *   **Supplier VAT ID (\`supplierVatId\`):** Extract the supplier's full VAT identification number (e.g., "NL805734958B01").
    *   **Supplier Country (\`supplierCountry\`):** Extract the 2-letter country code from the supplier's VAT ID (e.g., "NL").

5.  **Find the Taxpayer's Name (\`taxpayerName\`):**
    *   Locate the name of the landlord or the business entity receiving the invoice. This is often near the OIB or listed as the recipient.

**Output Format:**
Your entire response must be a single, valid JSON object. Do not add any text, explanations, or markdown formatting like \`\`\`json.

**Example of a perfect response:**
{
  "taxBase": 453.31,
  "oib": "12345678901",
  "period": "10/2025",
  "supplierName": "Booking.com B.V.",
  "supplierVatId": "NL805734958B01",
  "supplierCountry": "NL",
  "taxpayerName": "Apartmani Sunce"
}

If you cannot find a specific value, return \`null\` for that key.`;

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
    
    const rawText = response.text.trim();
    
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
        console.error("AI response did not contain a valid JSON object. Response:", rawText);
        throw new Error("Failed to parse AI response: No JSON object found.");
    }

    const jsonString = jsonMatch[0];
    const data = JSON.parse(jsonString);

    const expectedKeys = ['taxBase', 'oib', 'period', 'supplierName', 'supplierVatId', 'supplierCountry', 'taxpayerName'];
    if (typeof data !== 'object' || data === null || !expectedKeys.every(key => key in data)) {
         console.error("Parsed JSON does not have the expected structure. Data:", data);
         throw new Error("AI response has an invalid data structure.");
    }
    
    return {
        taxBase: data.taxBase ? parseFloat(data.taxBase) : null,
        oib: data.oib || null,
        period: data.period || null,
        supplierName: data.supplierName || null,
        supplierVatId: data.supplierVatId || null,
        supplierCountry: data.supplierCountry || null,
        taxpayerName: data.taxpayerName || null,
    };

  } catch (error) {
    if (error instanceof SyntaxError) {
        console.error("Failed to parse JSON from Gemini response:", error.message);
    } else {
        console.error("Error analyzing invoice with Gemini API:", error);
    }
    throw new Error("Failed to analyze invoice. The AI could not process the document.");
  }
};