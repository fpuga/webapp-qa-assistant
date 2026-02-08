import { GoogleGenerativeAI } from '@google/generative-ai';

export type LLMOptions = {
  prompt: string;
  context?: string;
};

export type LLMResult = {
  text: string;
};

export interface LLMProvider {
  complete(options: LLMOptions): Promise<LLMResult>;
}

export class GeminiProvider implements LLMProvider {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  async complete(options: LLMOptions): Promise<LLMResult> {
    const fullPrompt = options.context 
      ? `Context:\n${options.context}\n\nTask:\n${options.prompt}`
      : options.prompt;
    
    const result = await this.model.generateContent(fullPrompt);
    const response = await result.response;
    return { text: response.text() };
  }
}

export function getLLMProvider(env: Record<string, string | undefined>): LLMProvider {
  const apiKey = env.GOOGLE_API_KEY || env.GEMINI_API_KEY;
  if (apiKey) {
    return new GeminiProvider(apiKey);
  }

  console.warn('No LLM API key found. Using mock provider.');
  return {
    async complete(options: LLMOptions) {
      return { text: 'Mocked LLM Response (no API key found)' };
    }
  };
}