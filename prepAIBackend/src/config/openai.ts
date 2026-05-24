import OpenAI from 'openai';
import { env } from './env';

let client: OpenAI | null = null;

/**
 * Returns a lazily-initialized OpenAI client.
 * Throws if OPENAI_API_KEY is not configured.
 */
export function getOpenAIClient(): OpenAI {
  if (!client) {
    const apiKey = process.env.openaiApiKey;
    if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
      throw new Error(
        'OPENAI_API_KEY is not configured. Set it in your .env file.'
      );
    }
    client = new OpenAI({ apiKey: apiKey.trim() });
  }
  return client;
}
