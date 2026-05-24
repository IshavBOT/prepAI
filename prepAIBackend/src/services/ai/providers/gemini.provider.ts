import { GoogleGenerativeAI, GoogleGenerativeAIError } from '@google/generative-ai';
import { env } from '../../../config/env';

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_TIMEOUT_MS = 60_000;

let client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
      throw new Error(
        'GEMINI_API_KEY is not configured. Set it in your .env file.'
      );
    }
    client = new GoogleGenerativeAI(apiKey.trim());
  }
  return client;
}

/**
 * Generates JSON text from Gemini. Returns raw string; caller parses.
 */
export async function generateContent(prompt: string): Promise<string> {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 4096,
      responseMimeType: 'application/json'
    }
  });

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Gemini request timed out')), GEMINI_TIMEOUT_MS);
  });

  try {
    const result = await Promise.race([
      model.generateContent(prompt),
      timeoutPromise
    ]);

    const response = result.response;
    const text = response.text?.();

    if (!text || typeof text !== 'string') {
      throw new Error('Empty or invalid response from Gemini');
    }

    return text.trim();
  } catch (err) {
    if (err instanceof Error) {
      if (err.name === 'AbortError') {
        throw new Error('Gemini request timed out');
      }
      if (err.message.includes('GEMINI_API_KEY')) {
        throw err;
      }
      if (err instanceof GoogleGenerativeAIError) {
        const msg = err.message.toLowerCase();
        if (/rate limit|quota|429|resource_exhausted/i.test(msg)) {
          throw new Error('Gemini rate limit exceeded. Please try again later.');
        }
        if (/invalid|api key|401|403/i.test(msg)) {
          throw new Error('Gemini API configuration error. Check GEMINI_API_KEY.');
        }
      }
    }
    throw err;
  }
}

/** Alias for backward compatibility with roadmap flow */
export const generateRoadmap = generateContent;
