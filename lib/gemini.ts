import { GoogleGenAI } from '@google/genai';

/**
 * Construct the Gemini client only when a request actually needs it.
 * This prevents static imports/prerendering from initializing the SDK with
 * an empty key. The key remains a server-side runtime secret.
 */
export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'void-nexus',
      },
    },
  });
}
