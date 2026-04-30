import { db } from '@designos/db';
import { MemoryTier, IMemoryTier, ArchivalMemoryEntry } from './types';

/**
 * Tier 3: Archival Memory (Structured)
 * 
 * Handles persistent state and structured knowledge (Style DNA, Preferences).
 * Uses the archival_memory table for JSONB storage.
 */
export class ArchivalMemory implements IMemoryTier {
  public tier = MemoryTier.ARCHIVAL;

  /**
   * Get a structured value from archival memory
   */
  async get(userId: string, key: string): Promise<any> {
    const entry = await db.archivalMemory.findUnique({
      where: {
        userId_key: {
          userId,
          key
        }
      }
    });

    return entry ? entry.value : null;
  }

  /**
   * Set a structured value in archival memory (Upsert)
   */
  async set(userId: string, data: { key: string; value: any }): Promise<void> {
    const { key, value } = data;

    await db.archivalMemory.upsert({
      where: {
        userId_key: {
          userId,
          key
        }
      },
      update: {
        value,
        updatedAt: new Date()
      },
      create: {
        userId,
        key,
        value,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
  }

  /**
   * Get all archival entries for a user (filtered by key prefix)
   */
  async getAll(userId: string, prefix?: string): Promise<Record<string, any>> {
    const entries = await db.archivalMemory.findMany({
      where: {
        userId,
        key: prefix ? { startsWith: prefix } : undefined
      }
    });

    const result: Record<string, any> = {};
    entries.forEach(e => {
      result[e.key] = e.value;
    });

    return result;
  }

  /**
   * Delete a specific entry
   */
  async delete(userId: string, key: string): Promise<void> {
    await db.archivalMemory.delete({
      where: {
        userId_key: {
          userId,
          key
        }
      }
    }).catch(() => {}); // Ignore if not found
  }
}

export default new ArchivalMemory();
