/**
 * Abstract AI Provider interface for Vettora.
 * Decouples controllers and domain services from specific LLM vendors.
 */
export class AIProvider {
  constructor(name = 'base') {
    this.name = name;
  }

  isConfigured() {
    return false;
  }

  async generateStructuredJson(_promptOptions) {
    throw new Error(`${this.name}: generateStructuredJson() is not implemented.`);
  }

  async analyzeResume(_payload) {
    throw new Error(`${this.name}: analyzeResume() is not implemented.`);
  }

  async evaluateCandidate(_payload) {
    throw new Error(`${this.name}: evaluateCandidate() is not implemented.`);
  }

  async generateJobDescription(_payload) {
    throw new Error(`${this.name}: generateJobDescription() is not implemented in Commit 02.`);
  }

  async recommendPlatforms(_payload) {
    throw new Error(`${this.name}: recommendPlatforms() is not implemented in Commit 02.`);
  }

  async generateInterviewQuestions(_payload) {
    throw new Error(`${this.name}: generateInterviewQuestions() is not implemented in Commit 02.`);
  }
}
