import OpenAI from 'openai';

/**
 * Embeddings Helper
 * 
 * Handles generation of vector embeddings using OpenAI.
 * Uses text-embedding-3-small (1536 dims).
 */
export class EmbeddingsHelper {
  private client: OpenAI;
  private model: string;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.model = process.env.RECALL_MEMORY_MODEL || 'text-embedding-3-small';
  }

  /**
   * Generate embedding for a text string
   */
  async generate(text: string): Promise<number[]> {
    try {
      const response = await this.client.embeddings.create({
        model: this.model,
        input: text.replace(/\n/g, ' '),
        encoding_format: 'float',
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Failed to generate embedding:', error);
      throw new Error(`Embedding generation failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Batch generate embeddings (efficient for multiple entries)
   */
  async generateBatch(texts: string[]): Promise<number[][]> {
    try {
      const response = await this.client.embeddings.create({
        model: this.model,
        input: texts.map(t => t.replace(/\n/g, ' ')),
        encoding_format: 'float',
      });

      return response.data.map(d => d.embedding);
    } catch (error) {
      console.error('Failed to generate batch embeddings:', error);
      throw error;
    }
  }
}

export default new EmbeddingsHelper();
