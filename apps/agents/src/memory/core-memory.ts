import { MemoryTier, IMemoryTier, CoreMemoryEntry } from './types';

/**
 * Tier 1: Core Memory (Ephemeral)
 * 
 * Simple, high-speed in-memory LRU cache for active session context.
 * Strictly temporary as requested for performance.
 */
export class CoreMemory implements IMemoryTier {
  public tier = MemoryTier.CORE;
  private cache: Map<string, Map<string, CoreMemoryEntry>> = new Map();
  private maxEntriesPerUser = 50;

  constructor(maxEntries: number = 50) {
    this.maxEntriesPerUser = maxEntries;
  }

  /**
   * Get specific context from core memory
   */
  async get(userId: string, key: string): Promise<any> {
    const userCache = this.cache.get(userId);
    if (!userCache) return null;

    const entry = userCache.get(key);
    if (!entry) return null;

    // Check expiration
    if (entry.expiresAt < new Date()) {
      userCache.delete(key);
      return null;
    }

    // Move to end (most recently used)
    userCache.delete(key);
    userCache.set(key, entry);

    return entry.content;
  }

  /**
   * Set context in core memory
   * data: { key: string, content: any, ttlMs?: number, sessionId: string }
   */
  async set(userId: string, data: { key: string; content: any; sessionId: string; ttlMs?: number }): Promise<void> {
    if (!this.cache.has(userId)) {
      this.cache.set(userId, new Map());
    }

    const userCache = this.cache.get(userId)!;
    const { key, content, sessionId, ttlMs = 3600000 } = data; // Default 1 hour TTL

    // LRU Eviction
    if (userCache.size >= this.maxEntriesPerUser && !userCache.has(key)) {
      const firstEntryKey = userCache.keys().next().value;
      if (firstEntryKey) userCache.delete(firstEntryKey);
    }

    userCache.set(key, {
      id: `core_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      userId,
      sessionId,
      content,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + ttlMs)
    });
  }

  /**
   * Clear all core memory for a user
   */
  async clear(userId: string): Promise<void> {
    this.cache.delete(userId);
  }

  /**
   * Get all active context for a user (used for LLM prompt hydration)
   */
  async getAll(userId: string): Promise<Record<string, any>> {
    const userCache = this.cache.get(userId);
    if (!userCache) return {};

    const result: Record<string, any> = {};
    const now = new Date();

    for (const [key, entry] of userCache.entries()) {
      if (entry.expiresAt > now) {
        result[key] = entry.content;
      }
    }

    return result;
  }
}

export default new CoreMemory();
