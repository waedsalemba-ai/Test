import { GoogleGenAI } from '@google/genai';

let aiClient: GoogleGenAI | null = null;
export function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }
  return aiClient;
}

export async function generateContentWithRetry(
  ai: GoogleGenAI,
  request: any,
  maxRetries = 5,
  initialDelayMs = 15000
) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await ai.models.generateContent(request);
    } catch (err: any) {
      const errObjString = typeof err === 'object' ? JSON.stringify(err, Object.getOwnPropertyNames(err)) : String(err);
      const errString = String(err?.message || '') + ' ' + errObjString + ' ' + String(err);
      const isRateLimit = 
        err?.status === 'RESOURCE_EXHAUSTED' || 
        err?.error?.status === 'RESOURCE_EXHAUSTED' ||
        err?.status === 429 || 
        err?.error?.code === 429 ||
        errString.includes('429') ||
        errString.includes('RESOURCE_EXHAUSTED') ||
        errString.includes('Quota exceeded');
        
      if (isRateLimit && attempt < maxRetries - 1) {
        attempt++;
        let delay = initialDelayMs * Math.pow(2, attempt - 1);
        
        // Try to parse delay from message: "Please retry in 37.18s."
        const match = errString.match(/retry in ([\d\.]+)s/);
        if (match && match[1]) {
          const parsedDelay = parseFloat(match[1]) * 1000;
          if (!isNaN(parsedDelay) && parsedDelay > delay) {
            delay = parsedDelay + 2000; // Add 2s buffer
          }
        }
        
        console.warn(`[GEMINI API] Rate limit hit. Retrying in ${Math.round(delay)}ms... (Attempt ${attempt} of ${maxRetries - 1})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw err;
      }
    }
  }
  throw new Error("Max retries exceeded for Gemini API");
}
