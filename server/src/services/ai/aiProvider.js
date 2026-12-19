/**
 * Abstract AI Provider interface for Vettora.
 * Decouples controllers and domain services from specific LLM vendors (e.g. Gemini).
 * Implementations are wired in Commit 02-04.
 */
export class AIProvider {
  constructor(name = 'base') {
    this.name = name;
  }

  async analyzeResume(_payload) {
    throw new Error(`${this.name}: analyzeResume() is not implemented in Commit 01.`);
  }

  async evaluateCandidate(_payload) {
    throw new Error(`${this.name}: evaluateCandidate() is not implemented in Commit 01.`);
  }

  async generateJobDescription(_payload) {
    throw new Error(`${this.name}: generateJobDescription() is not implemented in Commit 01.`);
  }

  async recommendPlatforms(_payload) {
    throw new Error(`${this.name}: recommendPlatforms() is not implemented in Commit 01.`);
  }

  async generateInterviewQuestions(_payload) {
    throw new Error(`${this.name}: generateInterviewQuestions() is not implemented in Commit 01.`);
  }
}
