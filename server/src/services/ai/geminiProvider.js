import { AIProvider } from './aiProvider.js';
import env from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';

const DEFAULT_GEMINI_MODEL = 'gemini-2.0-flash';
const DEFAULT_TIMEOUT_MS = 25000;
const MAX_RETRIES = 2;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stripJsonFences(rawText = '') {
  return rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

export class GeminiProvider extends AIProvider {
  constructor(apiKey = env.geminiApiKey, model = DEFAULT_GEMINI_MODEL) {
    super('gemini');
    this.apiKey = apiKey;
    this.model = model;
  }

  isConfigured() {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  async generateStructuredJson({
    systemInstruction,
    userPrompt,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  }) {
    if (!this.isConfigured()) {
      throw new AppError(
        'GEMINI_API_KEY is not configured. Add it to your server .env file to run AI screening.',
        503
      );
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${encodeURIComponent(
      this.apiKey
    )}`;

    const requestBody = {
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    };

    let lastError = null;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
          signal: controller.signal,
        });

        clearTimeout(timer);

        if (response.status === 429 || response.status >= 500) {
          const errText = await response.text().catch(() => '');
          lastError = new AppError(
            response.status === 429
              ? 'Gemini API rate limit reached. Please retry shortly.'
              : `Gemini API temporary error (${response.status}).`,
            response.status === 429 ? 429 : 502,
            errText ? { providerStatus: response.status } : null
          );

          if (attempt < MAX_RETRIES) {
            await sleep(800 * Math.pow(2, attempt));
            continue;
          }
          throw lastError;
        }

        if (!response.ok) {
          throw new AppError(
            `Gemini API request failed with status ${response.status}.`,
            502
          );
        }

        const payload = await response.json();
        const candidateText =
          payload?.candidates?.[0]?.content?.parts?.[0]?.text || '';

        if (!candidateText) {
          throw new AppError('Gemini API returned an empty response.', 502);
        }

        const cleaned = stripJsonFences(candidateText);
        return JSON.parse(cleaned);
      } catch (error) {
        clearTimeout(timer);

        if (error.name === 'AbortError') {
          lastError = new AppError(
            'Gemini API request timed out. Please retry.',
            504
          );
          if (attempt < MAX_RETRIES) {
            await sleep(600 * Math.pow(2, attempt));
            continue;
          }
          throw lastError;
        }

        if (error instanceof SyntaxError) {
          lastError = new AppError(
            'Gemini API returned malformed JSON.',
            502
          );
          if (attempt < MAX_RETRIES) {
            await sleep(500);
            continue;
          }
          throw lastError;
        }

        if (error instanceof AppError) {
          throw error;
        }

        lastError = new AppError(
          'Unable to reach Gemini API.',
          502
        );
        if (attempt < MAX_RETRIES) {
          await sleep(600 * Math.pow(2, attempt));
          continue;
        }
        throw lastError;
      }
    }

    throw lastError || new AppError('AI provider request failed.', 502);
  }
}
