import { AIProvider } from './aiProvider.js';
import env from '../../config/env.js';

/**
 * Gemini AI Provider stub prepared for Commit 02-04.
 * Keeps Gemini API configuration isolated from Express controllers.
 */
export class GeminiProvider extends AIProvider {
  constructor(apiKey = env.geminiApiKey) {
    super('gemini');
    this.apiKey = apiKey;
  }

  isConfigured() {
    return Boolean(this.apiKey);
  }
}
