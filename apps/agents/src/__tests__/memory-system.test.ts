import { HierarchicalMemoryManager } from '../memory/hierarchical-memory';
import coreMemory from '../memory/core-memory';

/**
 * Memory System Verification Test
 * 
 * Tests the 4-tier cognitive memory architecture.
 */
describe('Hierarchical Memory System', () => {
  const testUserId = 'test-user-123';
  const testSessionId = 'test-session-456';
  const memoryManager = new HierarchicalMemoryManager();

  beforeEach(async () => {
    await coreMemory.clear(testUserId);
  });

  describe('Tier 1: Core Memory', () => {
    it('should store and retrieve ephemeral context', async () => {
      await memoryManager.setCore(testUserId, testSessionId, 'current_task', 'build-ui');
      const val = await memoryManager.getCore(testUserId, 'current_task');
      expect(val).toBe('build-ui');
    });

    it('should respect LRU limits', async () => {
      // Core memory implementation has a default of 50 entries
      for (let i = 0; i < 60; i++) {
        await memoryManager.setCore(testUserId, testSessionId, `key_${i}`, i);
      }
      
      const firstEntry = await memoryManager.getCore(testUserId, 'key_0');
      const lastEntry = await memoryManager.getCore(testUserId, 'key_59');
      
      expect(firstEntry).toBeNull(); // Should have been evicted
      expect(lastEntry).toBe(59);
    });
  });

  describe('Orchestration', () => {
    it('should produce a unified context block', async () => {
      await memoryManager.setCore(testUserId, testSessionId, 'active_step', 'initializing');
      
      const context = await memoryManager.getUnifiedContext(testUserId, testSessionId, 'How do I start?');
      
      expect(context).toContain('### AGENT COGNITIVE CONTEXT');
      expect(context).toContain('active_step');
      expect(context).toContain('initializing');
    });
  });
});
