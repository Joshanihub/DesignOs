import { db } from '@designos/db';
import { MemoryTier, IMemoryTier, MemorySearchOptions, RecallMemoryEntry } from './types';
import embeddingsHelper from './embeddings-helper';

/**
 * Tier 2: Recall Memory (Semantic)
 * 
 * Handles long-term episodic memory using pgvector and OpenAI embeddings.
 * Allows the agent to "remember" similar past interactions.
 */
export class RecallMemory implements IMemoryTier {
  public tier = MemoryTier.RECALL;

  /**
   * Add a new semantic memory
   */
  async set(userId: string, data: { content: string; metadata?: Record<string, any> }): Promise<void> {
    const { content } = data;
    if (!content) return;

    // Generate embedding
    const embedding = await embeddingsHelper.generate(content);

    // Store in database
    // We use a raw query because Prisma's default client doesn't handle the vector type well in create
    await db.$executeRaw`
      INSERT INTO recall_memory (id, user_id, content, embedding, created_at)
      VALUES (
        gen_random_uuid()::TEXT,
        ${userId},
        ${content},
        ${embedding}::vector,
        NOW()
      )
    `;
  }

  /**
   * Get semantic memories by similarity (query)
   */
  async get(userId: string, query: string, options: MemorySearchOptions = {}): Promise<RecallMemoryEntry[]> {
    const { limit = 5, threshold = 0.7 } = options;
    
    // Generate embedding for the query
    const queryEmbedding = await embeddingsHelper.generate(query);

    // Perform vector search using cosine similarity
    // 1 - (embedding <=> queryEmbedding) is cosine similarity in pgvector
    const results = await db.$queryRaw<any[]>`
      SELECT 
        id, 
        content, 
        created_at as "createdAt",
        1 - (embedding <=> ${queryEmbedding}::vector) as similarity
      FROM recall_memory
      WHERE user_id = ${userId}
      AND 1 - (embedding <=> ${queryEmbedding}::vector) > ${threshold}
      ORDER BY similarity DESC
      LIMIT ${limit}
    `;

    return results.map(r => ({
      id: r.id,
      userId,
      content: r.content,
      createdAt: r.createdAt,
      metadata: { similarity: r.similarity }
    }));
  }

  /**
   * Integration method for the tiered system (Get results as a combined string)
   */
  async getContext(userId: string, query: string, options?: MemorySearchOptions): Promise<string> {
    const memories = await this.get(userId, query, options);
    if (memories.length === 0) return '';

    return memories
      .map(m => `[Memory ${m.createdAt.toLocaleDateString()}]: ${m.content}`)
      .join('\n---\n');
  }
}

export default new RecallMemory();
