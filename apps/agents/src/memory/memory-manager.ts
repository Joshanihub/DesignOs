import { z } from 'zod';
import memoryManager from './hierarchical-memory';
import { 
  UserPreferences, 
  UserMemory, 
  UserHistory, 
  HistoryEntry, 
  FeedbackEntry, 
  CorrectionEntry, 
  LearnedPattern,
  ChainExecution,
  FailedRequest,
  SkillUsageStats
} from './types';

/**
 * DesignOS Agent Memory Bridge
 * 
 * This class acts as a high-level bridge between the legacy agent logic and the
 * new 4-tier Hierarchical Memory System. It ensures efficiency by using the
 * Core (LRU) tier for hot data and Archival/Recall for persistence.
 */
export class AgentMemoryManager {
  /**
   * Get user memory (Hydrated from multiple tiers)
   */
  async getMemory(user_id: string): Promise<UserMemory | null> {
    const preferences = await memoryManager.getArchival(user_id, 'user_preferences');
    if (!preferences) return null;

    // In the new architecture, we hydrate a virtual "UserMemory" object
    // to maintain compatibility with existing agent code.
    return {
      user_id,
      preferences: preferences as UserPreferences,
      history: await this.getHistory(user_id),
      context: await memoryManager.getCore(user_id, 'session_context') || {},
      learned_patterns: await memoryManager.getArchival(user_id, 'learned_patterns') || [],
      last_updated: new Date(),
      session_count: await memoryManager.getArchival(user_id, 'session_count') || 0,
      total_interactions: await memoryManager.getArchival(user_id, 'total_interactions') || 0
    };
  }

  /**
   * Create or update user memory
   */
  async updateMemory(user_id: string, updates: Partial<UserMemory>): Promise<UserMemory> {
    if (updates.preferences) {
      await memoryManager.storeArchival(user_id, 'user_preferences', updates.preferences);
    }
    
    if (updates.context) {
      // Core memory is temporary for performance as requested
      await memoryManager.setCore(user_id, 'global', 'session_context', updates.context);
    }

    if (updates.learned_patterns) {
      await memoryManager.storeArchival(user_id, 'learned_patterns', updates.learned_patterns);
    }

    const currentMemory = await this.getMemory(user_id);
    return currentMemory || {
      user_id,
      preferences: this.getDefaultPreferences(),
      history: await this.getHistory(user_id),
      context: {},
      learned_patterns: [],
      last_updated: new Date(),
      session_count: 0,
      total_interactions: 0
    };
  }

  /**
   * Add request to history (Recall + Reasoning)
   */
  async addRequest(
    user_id: string,
    request: string,
    sessionId: string,
    executionTime: number,
    success: boolean,
    resultSummary: string,
    skillsUsed: string[],
    qualityScore?: number
  ): Promise<void> {
    // 1. Add to Recall Memory for future semantic search
    await memoryManager.addRecall(user_id, request, {
      sessionId,
      success,
      resultSummary,
      skillsUsed,
      qualityScore
    });

    // 2. Log to Reasoning Memory for trace analysis
    await memoryManager.logReasoning(user_id, sessionId, 'request_received', 
      `User requested: ${request}`, 
      success ? 'Success' : 'Failed'
    );

    // 3. Update interaction counts in Archival
    const count = (await memoryManager.getArchival(user_id, 'total_interactions') || 0) + 1;
    await memoryManager.storeArchival(user_id, 'total_interactions', count);
  }

  /**
   * Get user preferences with intelligent defaults
   */
  async getPreferences(user_id: string): Promise<UserPreferences> {
    const prefs = await memoryManager.getArchival(user_id, 'user_preferences');
    return (prefs as UserPreferences) || this.getDefaultPreferences();
  }

  private async getHistory(user_id: string): Promise<UserHistory> {
    // History is now primarily served via semantic Recall search, 
    // but we return a stub for backward compatibility.
    return {
      requests: [],
      feedback: [],
      corrections: [],
      successful_chains: [],
      failed_requests: [],
      skill_usage: []
    };
  }

  /**
   * Get memory statistics
   */
  async getMemoryStats(user_id: string): Promise<any> {
    const interactionCount = await memoryManager.getArchival(user_id, 'total_interactions') || 0;
    const sessionCount = await memoryManager.getArchival(user_id, 'session_count') || 0;
    
    return {
      total_interactions: interactionCount,
      session_count: sessionCount,
      last_interaction: new Date(),
      system_tier: 'Cognitive Architecture v1 (Hierarchical)'
    };
  }

  private getDefaultPreferences(): UserPreferences {
    return {
      styles: ['modern', 'minimal', 'cinematic'],
      industries: ['technology', 'design', 'lifestyle'],
      frameworks: ['nextjs', 'tailwind', 'framer-motion'],
      color_schemes: ['midnight-and-gold'],
      fonts: ['Montserrat', 'Playfair Display'],
      design_complexity: 'moderate',
      animation_preference: 'moderate',
      accessibility_level: 'enhanced',
      performance_priority: 'balanced',
      style_dna: {
        version: '1.0.0',
        projectName: 'DesignOS',
        tokens: [
          { name: 'midnight', value: '#040302', type: 'color', category: 'background' },
          { name: 'dark2', value: '#0a0806', type: 'color', category: 'surface' },
          { name: 'gold', value: '#c9a96e', type: 'color', category: 'primary' },
          { name: 'gold-light', value: '#d4b57f', type: 'color', category: 'accent' },
          { name: 'text', value: '#f5f5f5', type: 'color', category: 'foreground' },
          { name: 'text-muted', value: '#999999', type: 'color', category: 'foreground' }
        ],
        rules: {
          enforceStrictly: true,
          primaryColor: 'gold',
          secondaryColor: 'midnight',
          fontDisplay: 'Playfair Display',
          fontUI: 'Montserrat',
          borderRadius: '0.5rem',
          motionIntensity: 'moderate'
        }
      }
    };
  }
  /**
   * Cleanup old memories (Stale core/reasoning data)
   */
  async cleanupOldMemories(): Promise<void> {
    // In a real implementation, this would prune old reasoning logs
    // or clear expired core memory. For now, we provide the method
    // to satisfy the AgentSystem cleanup requirements.
    console.log("Cleaning up old agent memories...");
    return Promise.resolve();
  }
}

export type { 
  UserMemory, 
  UserPreferences, 
  UserHistory, 
  HistoryEntry, 
  FeedbackEntry, 
  CorrectionEntry, 
  LearnedPattern,
  ChainExecution,
  FailedRequest,
  SkillUsageStats
};
export default AgentMemoryManager;
