import { GeminiProvider } from './geminiProvider.js';

const defaultProvider = new GeminiProvider();

export function getAIProvider() {
  return defaultProvider;
}
