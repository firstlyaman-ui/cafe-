import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // AI Menu Generation Endpoint with Model Fallback & Retry
  app.post('/api/generate-menu', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;
      if (!imageBase64 || !mimeType) {
        return res.status(400).json({ error: 'Missing imageBase64 or mimeType' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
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
        // Try up to 2 attempts per model with backoff
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            console.log(`[AI Menu] Trying model ${modelName} (attempt ${attempt})...`);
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
                console.log(`[AI Menu] Successfully generated ${parsed.length} items using ${modelName}`);
                break;
              }
            }
          } catch (err: any) {
            lastError = err;
            console.warn(`[AI Menu] Model ${modelName} attempt ${attempt} failed:`, err?.message || err);
            // If temporary 503/429/high demand, wait before next attempt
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

      res.json({ items: generatedItems });

    } catch (error: any) {
      console.error('Menu generation error:', error);
      res.status(500).json({ error: error.message || 'Failed to generate menu. Please try again in a few moments.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global Error Handler after all routes
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof URIError || err?.name === 'URIError') {
      return res.redirect('/');
    }
    if (err instanceof SyntaxError && 'status' in err && (err as any).status === 400) {
      return res.status(400).json({ error: 'Invalid JSON' });
    }
    console.error('Server error:', err);
    res.status(500).send('Internal Server Error');
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

