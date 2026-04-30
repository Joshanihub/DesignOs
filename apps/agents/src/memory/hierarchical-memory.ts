import { MemoryTier, IMemoryTier, MemorySearchOptions } from './types';
import coreMemory from './core-memory';
import recallMemory from './recall-memory';
import archivalMemory from './archival-memory';
import reasoningMemory from './reasoning-memory';

/**
 * Hierarchical Memory Manager
 * 
 * Orchestrates the 4 tiers of cognitive memory:
 * 1. Core (LRU/Ephemeral)
 * 2. Recall (Vector/Semantic)
 * 3. Archival (Structured/KV)
 * 4. Reasoning (Trace/Logs)
 */
export class HierarchicalMemoryManager {
  /**
   * Add context to core memory (Ephemeral)
   */
  async setCore(userId: string, sessionId: string, key: string, content: any, ttlMs?: number): Promise<void> {
    await coreMemory.set(userId, { key, content, sessionId, ttlMs });
  }

  /**
   * Get context from core memory
   */
  async getCore(userId: string, key: string): Promise<any> {
    return coreMemory.get(userId, key);
  }

  /**
   * Add a semantic memory (Recall)
   */
  async addRecall(userId: string, content: string, metadata?: Record<string, any>): Promise<void> {
    await recallMemory.set(userId, { content, metadata });
  }

  /**
   * Search semantic memory by query
   */
  async searchRecall(userId: string, query: string, options?: MemorySearchOptions): Promise<any[]> {
    return recallMemory.get(userId, query, options);
  }

  /**
   * Store structured state (Archival)
   */
  async storeArchival(userId: string, key: string, value: any): Promise<void> {
    await archivalMemory.set(userId, { key, value });
  }

  /**
   * Retrieve structured state
   */
  async getArchival(userId: string, key: string): Promise<any> {
    return archivalMemory.get(userId, key);
  }

  /**
   * Log a reasoning step (Reasoning)
   */
  async logReasoning(userId: string, sessionId: string, step: string, reasoning: string, outcome?: string): Promise<void> {
    await reasoningMemory.set(userId, { sessionId, step, reasoning, outcome });
  }

  /**
   * Get full context for prompt hydration
   * Efficiently gathers relevant bits from all tiers.
   */
  async getUnifiedContext(userId: string, sessionId: string, currentQuery: string): Promise<string> {
    // 1. Get all core context
    const coreContext = await coreMemory.getAll(userId);
    
    // 2. Search for semantically relevant history (Recall)
    const semanticHistory = await recallMemory.getContext(userId, currentQuery, { limit: 3 });

    // 3. Get key preferences (Archival)
    const preferences = await archivalMemory.get(userId, 'user_preferences');

    // Format the context block
    let contextBlock = '### AGENT COGNITIVE CONTEXT\n\n';

    if (Object.keys(coreContext).length > 0) {
      contextBlock += `[Current Active State]:\n${JSON.stringify(coreContext, null, 2)}\n\n`;
    }

    if (preferences) {
      contextBlock += `[Persistent Stylistic DNA]:\n${JSON.stringify(preferences, null, 2)}\n\n`;
    }

    if (semanticHistory) {
      contextBlock += `[Relevant Historical Context]:\n${semanticHistory}\n\n`;
    }

    return contextBlock;
  }

  /**
   * Clear user session data
   */
  async clearSession(userId: string): Promise<void> {
    await coreMemory.clear(userId);
    // Note: Archival and Recall are persistent.
  }
}

export default new HierarchicalMemoryManager();
