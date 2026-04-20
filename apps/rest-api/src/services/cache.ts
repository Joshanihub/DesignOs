/**
 * AI Response Caching Service
 * Reduces costs by caching similar prompts and their generated designs
 */

interface CacheEntry {
  data: any;
  expiresAt: number;
}

class CacheService {
  private cache: Map<string, CacheEntry> = new Map();
  private readonly DEFAULT_TTL = 3600 * 24 * 1000; // 24 hours

  private generateKey(prompt: string, options: any): string {
    const serializedOptions = JSON.stringify(options);
    return `${prompt.trim().toLowerCase()}:${serializedOptions}`;
  }

  public async get(prompt: string, options: any): Promise<any | null> {
    const key = this.generateKey(prompt, options);
    const entry = this.cache.get(key);

    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  public async set(prompt: string, options: any, data: any, ttlMs: number = this.DEFAULT_TTL): Promise<void> {
    const key = this.generateKey(prompt, options);
    this.cache.set(key, {
      data,
      expiresAt: Date.now() + ttlMs,
    });
  }

  public clear(): void {
    this.cache.clear();
  }
}

export const aiCache = new CacheService();
