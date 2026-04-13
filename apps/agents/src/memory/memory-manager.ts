/**
 * DesignOS Agent Memory System
 * 
 * This file implements the memory system for maintaining per-user context
 * across sessions, including preferences, history, and learned patterns.
 */

import { z } from 'zod';

// Memory Types
export interface UserMemory {
  user_id: string;
  preferences: UserPreferences;
  history: UserHistory;
  context: Record<string, any>;
  learned_patterns: LearnedPattern[];
  last_updated: Date;
  session_count: number;
  total_interactions: number;
}

export interface UserPreferences {
  styles: string[];
  industries: string[];
  frameworks: string[];
  color_schemes: string[];
  fonts: string[];
  design_complexity: 'simple' | 'moderate' | 'complex';
  animation_preference: 'minimal' | 'moderate' | 'rich';
  accessibility_level: 'basic' | 'enhanced' | 'comprehensive';
  performance_priority: 'speed' | 'quality' | 'balanced';
}

export interface UserHistory {
  requests: HistoryEntry[];
  feedback: FeedbackEntry[];
  corrections: CorrectionEntry[];
  successful_chains: ChainExecution[];
  failed_requests: FailedRequest[];
  skill_usage: SkillUsageStats[];
}

export interface HistoryEntry {
  id: string;
  request: string;
  timestamp: Date;
  session_id: string;
  execution_time: number;
  success: boolean;
  result_summary: string;
  skills_used: string[];
  quality_score?: number;
  user_rating?: number;
}

export interface FeedbackEntry {
  id: string;
  request_id: string;
  rating: number; // 1-5
  comments: string;
  timestamp: Date;
  category: 'overall' | 'design_quality' | 'functionality' | 'performance' | 'usability';
  specific_issues?: string[];
  positive_aspects?: string[];
}

export interface CorrectionEntry {
  id: string;
  request_id: string;
  issue: string;
  solution: string;
  timestamp: Date;
  auto_applied: boolean;
  correction_type: 'design' | 'code' | 'accessibility' | 'performance' | 'functionality';
  user_confirmed?: boolean;
}

export interface ChainExecution {
  id: string;
  chain_name: string;
  timestamp: Date;
  execution_time: number;
  success: boolean;
  skills_executed: string[];
  quality_metrics: Record<string, number>;
  user_satisfaction?: number;
}

export interface FailedRequest {
  id: string;
  request: string;
  timestamp: Date;
  error_type: string;
  error_message: string;
  retry_attempts: number;
  resolution?: string;
}

export interface SkillUsageStats {
  skill_name: string;
  usage_count: number;
  success_rate: number;
  average_execution_time: number;
  last_used: Date;
  user_satisfaction: number;
  preferred_contexts: string[];
}

export interface LearnedPattern {
  id: string;
  pattern_type: 'preference' | 'workflow' | 'correlation' | 'avoidance';
  pattern: string;
  confidence: number; // 0-1
  frequency: number;
  last_applied: Date;
  success_rate: number;
  context: Record<string, any>;
}

// Memory Manager Class
export class AgentMemoryManager {
  private memories: Map<string, UserMemory> = new Map();
  private persistenceEnabled: boolean;
  private storageKey = 'designos_agent_memories';

  constructor(persistenceEnabled: boolean = true) {
    this.persistenceEnabled = persistenceEnabled;
    this.loadMemories();
  }

  /**
   * Get user memory
   */
  getMemory(user_id: string): UserMemory | null {
    return this.memories.get(userId) || null;
  }

  /**
   * Create or update user memory
   */
  async updateMemory(user_id: string, updates: Partial<UserMemory>): Promise<UserMemory> {
    const existingMemory = this.getMemory(userId);
    
    const memory: UserMemory = existingMemory ? {
      ...existingMemory,
      ...updates,
      last_updated: new Date(),
      session_count: existingMemory.session_count + 1,
      total_interactions: existingMemory.total_interactions + 1
    } : {
      userId,
      preferences: {
        styles: [],
        industries: [],
        frameworks: [],
        color_schemes: [],
        fonts: [],
        design_complexity: 'moderate',
        animation_preference: 'moderate',
        accessibility_level: 'enhanced',
        performance_priority: 'balanced',
        ...updates.preferences
      },
      history: {
        requests: [],
        feedback: [],
        corrections: [],
        successful_chains: [],
        failed_requests: [],
        skill_usage: []
      },
      context: {},
      learned_patterns: [],
      last_updated: new Date(),
      session_count: 1,
      total_interactions: 1,
      ...updates
    };

    this.memories.set(userId, memory);
    
    if (this.persistenceEnabled) {
      await this.saveMemories();
    }

    return memory;
  }

  /**
   * Add request to history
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
    const memory = this.getMemory(userId);
    if (!memory) return;

    const historyEntry: HistoryEntry = {
      id: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      request,
      timestamp: new Date(),
      session_id: sessionId,
      execution_time: executionTime,
      success,
      result_summary: resultSummary,
      skills_used: skillsUsed,
      quality_score: qualityScore
    };

    // Keep only last 100 requests to prevent memory bloat
    memory.history.requests = [historyEntry, ...memory.history.requests.slice(0, 99)];

    await this.updateMemory(userId, { history: memory.history });
  }

  /**
   * Add user feedback
   */
  async addFeedback(
    user_id: string,
    requestId: string,
    rating: number,
    comments: string,
    category: FeedbackEntry['category'],
    specificIssues?: string[],
    positiveAspects?: string[]
  ): Promise<void> {
    const memory = this.getMemory(userId);
    if (!memory) return;

    const feedbackEntry: FeedbackEntry = {
      id: `fb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      request_id: requestId,
      rating,
      comments,
      timestamp: new Date(),
      category,
      specific_issues: specificIssues,
      positive_aspects: positiveAspects
    };

    memory.history.feedback.push(feedbackEntry);

    // Update preferences based on feedback
    this.updatePreferencesFromFeedback(memory, feedbackEntry);

    await this.updateMemory(userId, { history: memory.history });
  }

  /**
   * Add correction entry
   */
  async addCorrection(
    user_id: string,
    requestId: string,
    issue: string,
    solution: string,
    autoApplied: boolean,
    correctionType: CorrectionEntry['correction_type']
  ): Promise<void> {
    const memory = this.getMemory(userId);
    if (!memory) return;

    const correctionEntry: CorrectionEntry = {
      id: `corr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      request_id: requestId,
      issue,
      solution,
      timestamp: new Date(),
      auto_applied: autoApplied,
      correction_type: correctionType
    };

    memory.history.corrections.push(correctionEntry);

    // Learn from corrections
    await this.learnFromCorrection(memory, correctionEntry);

    await this.updateMemory(userId, { history: memory.history });
  }

  /**
   * Update skill usage statistics
   */
  async updateSkillUsage(
    user_id: string,
    skillName: string,
    success: boolean,
    executionTime: number,
    context?: Record<string, any>
  ): Promise<void> {
    const memory = this.getMemory(userId);
    if (!memory) return;

    let skillStats = memory.history.skill_usage.find(s => s.skill_name === skillName);
    
    if (!skillStats) {
      skillStats = {
        skill_name: skillName,
        usage_count: 0,
        success_rate: 0,
        average_execution_time: 0,
        last_used: new Date(),
        user_satisfaction: 0,
        preferred_contexts: []
      };
      memory.history.skill_usage.push(skillStats);
    }

    // Update statistics
    skillStats.usage_count++;
    skillStats.last_used = new Date();
    
    const totalSuccess = skillStats.success_rate * (skillStats.usage_count - 1) + (success ? 1 : 0);
    skillStats.success_rate = totalSuccess / skillStats.usage_count;
    
    const totalTime = skillStats.average_execution_time * (skillStats.usage_count - 1) + executionTime;
    skillStats.average_execution_time = totalTime / skillStats.usage_count;

    // Update preferred contexts
    if (context) {
      const contextKey = JSON.stringify(context);
      const existingContext = skillStats.preferred_contexts.find(c => c === contextKey);
      if (existingContext) {
        // Increment frequency (simplified)
        skillStats.preferred_contexts = skillStats.preferred_contexts.map(c => 
          c === contextKey ? `${c}_${skillStats.usage_count}` : c
        );
      } else {
        skillStats.preferred_contexts.push(contextKey);
      }
    }

    await this.updateMemory(userId, { history: memory.history });
  }

  /**
   * Add learned pattern
   */
  async addLearnedPattern(
    user_id: string,
    patternType: LearnedPattern['pattern_type'],
    pattern: string,
    confidence: number,
    context: Record<string, any>
  ): Promise<void> {
    const memory = this.getMemory(userId);
    if (!memory) return;

    const existingPattern = memory.learned_patterns.find(p => p.pattern === pattern);
    
    if (existingPattern) {
      // Update existing pattern
      existingPattern.confidence = Math.min(1, existingPattern.confidence + 0.1);
      existingPattern.frequency++;
      existingPattern.last_applied = new Date();
      existingPattern.context = { ...existingPattern.context, ...context };
    } else {
      // Add new pattern
      const newPattern: LearnedPattern = {
        id: `pat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        pattern_type: patternType,
        pattern,
        confidence,
        frequency: 1,
        last_applied: new Date(),
        success_rate: 0,
        context
      };
      memory.learned_patterns.push(newPattern);
    }

    await this.updateMemory(userId, { learned_patterns: memory.learned_patterns });
  }

  /**
   * Get user preferences with intelligent defaults
   */
  getPreferences(user_id: string): UserPreferences {
    const memory = this.getMemory(userId);
    return memory?.preferences || this.getDefaultPreferences();
  }

  /**
   * Get context-aware suggestions
   */
  getContextualSuggestions(user_id: string, currentContext: Record<string, any>): string[] {
    const memory = this.getMemory(userId);
    if (!memory) return [];

    const suggestions: string[] = [];

    // Based on learned patterns
    memory.learned_patterns
      .filter(p => p.confidence > 0.7)
      .forEach(pattern => {
        if (this.isContextMatch(pattern.context, currentContext)) {
          suggestions.push(pattern.pattern);
        }
      });

    // Based on successful history
    const recentSuccessful = memory.history.requests
      .filter(r => r.success && r.quality_score && r.quality_score > 80)
      .slice(0, 10);
    
    recentSuccessful.forEach(entry => {
      if (this.isContextMatch(memory.context, currentContext)) {
        suggestions.push(entry.request);
      }
    });

    // Remove duplicates and limit to 5 suggestions
    return [...new Set(suggestions)].slice(0, 5);
  }

  /**
   * Get skill recommendations based on context
   */
  getSkillRecommendations(user_id: string, context: Record<string, any>): string[] {
    const memory = this.getMemory(userId);
    if (!memory) return [];

    const recommendations: string[] = [];

    // Based on skill usage success rates
    memory.history.skill_usage
      .filter(s => s.success_rate > 0.8 && s.usage_count > 3)
      .sort((a, b) => b.success_rate - a.success_rate)
      .slice(0, 5)
      .forEach(skill => {
        recommendations.push(skill.skill_name);
      });

    // Based on preferred contexts
    memory.history.skill_usage.forEach(skill => {
      skill.preferred_contexts.forEach(contextKey => {
        if (this.isContextMatch(JSON.parse(contextKey), context)) {
          recommendations.push(skill.skill_name);
        }
      });
    });

    return [...new Set(recommendations)].slice(0, 5);
  }

  /**
   * Update preferences based on feedback
   */
  private updatePreferencesFromFeedback(memory: UserMemory, feedback: FeedbackEntry): void {
    if (feedback.rating >= 4) {
      // Positive feedback - strengthen current preferences
      return;
    }

    // Negative feedback - adjust preferences
    if (feedback.comments.toLowerCase().includes('too complex')) {
      memory.preferences.design_complexity = 'simple';
    }
    
    if (feedback.comments.toLowerCase().includes('too slow')) {
      memory.preferences.performance_priority = 'speed';
    }
    
    if (feedback.comments.toLowerCase().includes('not accessible')) {
      memory.preferences.accessibility_level = 'comprehensive';
    }
  }

  /**
   * Learn from corrections
   */
  private async learnFromCorrection(memory: UserMemory, correction: CorrectionEntry): Promise<void> {
    const pattern = `Avoid: ${correction.issue}. Use: ${correction.solution}`;
    
    await this.addLearnedPattern(
      memory.user_id,
      'avoidance',
      pattern,
      0.8,
      { correction_type: correction.correction_type }
    );
  }

  /**
   * Check if contexts match
   */
  private isContextMatch(patternContext: Record<string, any>, currentContext: Record<string, any>): boolean {
    const patternKeys = Object.keys(patternContext);
    const currentKeys = Object.keys(currentContext);
    
    // Check if at least 50% of pattern context keys match current context
    const matches = patternKeys.filter(key => 
      currentKeys.includes(key) && patternContext[key] === currentContext[key]
    );
    
    return matches.length >= Math.max(1, Math.floor(patternKeys.length * 0.5));
  }

  /**
   * Get default preferences
   */
  private getDefaultPreferences(): UserPreferences {
    return {
      styles: ['modern', 'minimal'],
      industries: ['technology', 'business'],
      frameworks: ['react', 'next.js'],
      color_schemes: ['dark', 'gold-accent'],
      fonts: ['inter', 'syne'],
      design_complexity: 'moderate',
      animation_preference: 'moderate',
      accessibility_level: 'enhanced',
      performance_priority: 'balanced'
    };
  }

  /**
   * Save memories to persistent storage
   */
  private async saveMemories(): Promise<void> {
    try {
      const memoriesArray = Array.from(this.memories.entries()).map(([userId, memory]) => ({
        ...memory
      }));
      
      localStorage.setItem(this.storageKey, JSON.stringify(memoriesArray));
    } catch (error) {
      console.warn('Failed to save agent memories:', error);
    }
  }

  /**
   * Load memories from persistent storage
   */
  private loadMemories(): void {
    if (!this.persistenceEnabled) return;

    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const memoriesArray = JSON.parse(stored);
        memoriesArray.forEach((memoryData: any) => {
          this.memories.set(memoryData.user_id, {
            ...memoryData,
            last_updated: new Date(memoryData.last_updated)
          });
        });
      }
    } catch (error) {
      console.warn('Failed to load agent memories:', error);
    }
  }

  /**
   * Clear old memories (cleanup)
   */
  async cleanupOldMemories(maxAge: number = 90 * 24 * 60 * 60 * 1000): Promise<void> {
    const cutoff = Date.now() - maxAge;
    
    for (const [userId, memory] of this.memories.entries()) {
      if (memory.last_updated.getTime() < cutoff) {
        this.memories.delete(userId);
      }
    }
    
    if (this.persistenceEnabled) {
      await this.saveMemories();
    }
  }

  /**
   * Get memory statistics
   */
  getMemoryStats(user_id: string): any {
    const memory = this.getMemory(userId);
    if (!memory) return null;

    return {
      total_requests: memory.history.requests.length,
      success_rate: memory.history.requests.filter(r => r.success).length / memory.history.requests.length,
      average_quality: memory.history.requests.reduce((sum, r) => sum + (r.quality_score || 0), 0) / memory.history.requests.length,
      most_used_skills: this.getMostUsedSkills(memory),
      learned_patterns_count: memory.learned_patterns.length,
      session_count: memory.session_count,
      last_interaction: memory.last_updated
    };
  }

  /**
   * Get most used skills
   */
  private getMostUsedSkills(memory: UserMemory): string[] {
    return memory.history.skill_usage
      .sort((a, b) => b.usage_count - a.usage_count)
      .slice(0, 5)
      .map(s => s.skill_name);
  }
}

export default AgentMemoryManager;
