import { GoogleGenAI, Type } from "@google/genai";

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { imageBase64, mimeType } = req.body || {};
    if (!imageBase64 || !mimeType) {
      return res.status(400).json({ error: 'Missing imageBase64 or mimeType' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY environment variable is not configured on Vercel.' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const imagePart = {
      inlineData: {
        mimeType,
        data: imageBase64,
      },
    };

    const promptString = `Extract all food and drink items from this physical menu image.
Categorize each item logically (e.g., Coffee & Drinks, Bakery & Pastries, Artisan Teas, All-Day Brunch, Sandwiches & Bowls).
For each item, extract:
- category: string
- name: string
- description: string (brief description or ingredients if visible, otherwise brief appetizing description)
- price: number (convert currency text like "$4.50" or "€5.00" or "450" into a pure number like 4.5 or 5.0)

Return ONLY valid JSON matching the schema.`;

    const candidateModels = [
      "gemini-3.6-flash",
      "gemini-3.1-flash-lite",
      "gemini-3.7-flash",
      "gemini-3.1-pro-preview"
    ];

    let lastError: any = null;
    let generatedItems: any[] | null = null;

    for (const modelName of candidateModels) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: { parts: [imagePart, { text: promptString }] },
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.ARRAY,
                description: "List of menu items extracted from the image.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: {
                      type: Type.STRING,
                      description: "The category of the item, e.g. Coffee & Drinks, Bakery & Pastries."
                    },
                    name: {
                      type: Type.STRING,
                      description: "The name of the menu item."
                    },
                    description: {
                      type: Type.STRING,
                      description: "Description of the item."
                    },
                    price: {
                      type: Type.NUMBER,
                      description: "Price as a numeric value."
                    }
                  },
                  required: ["category", "name", "price"]
                }
              }
            }
          });

          const text = response.text;
          if (text) {
            let cleanText = text.trim();
            if (cleanText.startsWith("```json")) {
              cleanText = cleanText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
            } else if (cleanText.startsWith("```")) {
              cleanText = cleanText.replace(/^```\s*/, "").replace(/\s*```$/, "");
            }
            const parsed = JSON.parse(cleanText);
            if (Array.isArray(parsed) && parsed.length > 0) {
              generatedItems = parsed;
              break;
            }
          }
        } catch (err: any) {
          lastError = err;
          if (attempt < 2) {
            await new Promise((r) => setTimeout(r, 1500 * attempt));
          }
        }
      }

      if (generatedItems) {
        break;
      }
    }

    if (!generatedItems) {
      throw lastError || new Error("Failed to extract menu items from image across models.");
    }

    return res.status(200).json({ items: generatedItems });
  } catch (error: any) {
    console.error('Menu generation error:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate menu.' });
  }
}
