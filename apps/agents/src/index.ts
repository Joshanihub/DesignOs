/**
 * DesignOS Agent System - Main Entry Point
 * 
 * This file exports the complete DesignOS agent system with all components
 * integrated and ready for use.
 */

import { DesignOSAgent } from './core/agent';
import { agentTools } from './tools';
import { QualityScorer } from './quality/scorer';
import { SkillChainManager, COMMON_CHAINS } from './chaining/skill-chain-manager';
import { AgentMemoryManager } from './memory/memory-manager';
import { ProgressStreamManager } from './progress/progress-stream';
import { CustomSkillManager } from './skills/custom-skills';
import { exampleSkills } from './skills/example-skills';

// Re-export types for convenience
export type {
  AgentContext,
  AgentMessage,
  AgentStep,
  AgentSkill,
  AgentTool
} from './core/agent';

export type {
  CustomSkill,
  SkillDNA,
  BrandKit,
  CustomStep,
  SkillTemplate,
  SkillVariable
} from './skills/custom-skills';

export type {
  ProgressStream,
  ProgressMessage,
  ProgressUpdate,
  ProgressSubscription
} from './progress/progress-stream';

export type {
  UserMemory,
  UserPreferences,
  UserHistory,
  HistoryEntry,
  FeedbackEntry,
  CorrectionEntry,
  ChainExecution,
  FailedRequest,
  SkillUsageStats,
  LearnedPattern
} from './memory/memory-manager';

export type {
  SkillChain,
  ChainCondition,
  ContextPassingConfig,
  ErrorHandlingConfig,
  ChainExecution as ChainExecutionType,
  SkillTransition
} from './chaining/skill-chain-manager';

export type {
  QualityReport,
  QualityMetrics,
  QualityIssue,
  RetryRecommendation
} from './quality/scorer';

// Main Agent System Class
class DesignOSAgentSystem {
  private agent: DesignOSAgent;
  private memoryManager: AgentMemoryManager;
  private chainManager: SkillChainManager;
  private progressManager: ProgressStreamManager;
  private customSkillManager: CustomSkillManager;

  constructor() {
    // Initialize core components
    this.memoryManager = new AgentMemoryManager();
    this.progressManager = new ProgressStreamManager();
    this.chainManager = new SkillChainManager();
    this.customSkillManager = new CustomSkillManager();

    // Initialize agent with all tools
    this.agent = new DesignOSAgent({
      user_id: 'system', // Will be set per user
      sessionId: 'system', // Will be set per session
      memory: {
        user_id: 'system',
        preferences: {
          styles: [],
          industries: [],
          frameworks: [],
          color_schemes: [],
          fonts: []
        },
        history: {
          requests: [],
          feedback: [],
          corrections: []
        },
        context: {},
        last_updated: new Date()
      } as any,
      tools: new Map(),
      skills: new Map(),
      progress_callback: (message: any) => {
        this.progressManager.addMessage(
          message.sessionId || 'default',
          {
            type: message.type,
            content: message.content,
            timestamp: message.timestamp,
            metadata: message.metadata
          }
        );
      }
    });

    // Register all tools
    Object.values(agentTools).forEach(tool => {
      this.agent.addTool(tool);
    });

    // Register common chains
    COMMON_CHAINS.forEach(chain => {
      this.chainManager.registerChain(chain);
    });

    // Register example skills
    Object.values(exampleSkills).forEach(skill => {
      this.customSkillManager.createSkill('system', skill);
    });
  }

  /**
   * Initialize agent for a specific user session
   */
  async initializeForUser(user_id: string, sessionId: string): Promise<void> {
    // Load or create user memory
    let memory = this.memoryManager.getMemory(userId);
    if (!memory) {
      memory = await this.memoryManager.updateMemory(userId, {
        userId,
        preferences: {
          styles: ['modern', 'minimal'],
          industries: ['technology', 'business'],
          frameworks: ['react', 'next.js'],
          color_schemes: ['dark', 'gold-accent'],
          fonts: ['inter', 'syne'],
          design_complexity: 'moderate',
          animation_preference: 'moderate',
          accessibility_level: 'enhanced',
          performance_priority: 'balanced'
        }
      });
    }

    // Load user's custom skills
    const userSkills = this.customSkillManager.getUserSkills(userId);
    userSkills.forEach(skill => {
      this.agent.addSkill(this.customSkillManager.toAgentSkill(skill));
    });

    // Update agent context
    this.agent.updateMemory(memory as any);
    this.agent.getContext().user_id = userId;
    this.agent.getContext().sessionId = sessionId;
  }

  /**
   * Process a user request with autonomous execution
   */
  async processRequest(
    user_id: string,
    sessionId: string,
    request: string,
    options: {
      autonomous?: boolean;
      useMemory?: boolean;
      useChains?: boolean;
      customSkillId?: string;
    } = {}
  ): Promise<any> {
    // Initialize for user if needed
    await this.initializeForUser(userId, sessionId);

    // Check for custom skill trigger
    if (options.customSkillId) {
      const customSkill = this.customSkillManager.getSkill(options.customSkillId);
      if (customSkill && this.matchesTrigger(request, customSkill.trigger_patterns)) {
        return await this.executeCustomSkill(customSkill, request, userId, sessionId);
      }
    }

    // Check for chain execution
    if (options.useChains) {
      const matchingChain = this.findMatchingChain(request);
      if (matchingChain) {
        return await this.executeChain(matchingChain.id, userId, sessionId);
      }
    }

    // Default autonomous execution
    if (options.autonomous) {
      return await this.executeAutonomously(request, userId, sessionId);
    }

    // Simple processing
    return await this.agent.processRequest(request);
  }

  /**
   * Execute custom skill
   */
  private async executeCustomSkill(
    skill: any,
    request: string,
    user_id: string,
    sessionId: string
  ): Promise<any> {
    console.log(`Executing custom skill: ${skill.name}`);

    // Update skill usage
    await this.customSkillManager.updateSkillUsage(skill.id, true);

    // Create progress stream
    const stream = this.progressManager.createStream(sessionId, userId, skill.custom_steps?.length);

    // Execute custom steps
    const results = [];
    for (let i = 0; i < (skill.custom_steps?.length || 0); i++) {
      const step = skill.custom_steps![i];
      
      this.progressManager.updateStep(
        stream.id,
        i + 1,
        step.name,
        0
      );

      try {
        // Mock step execution - would integrate with actual tools
        const result = await this.mockStepExecution(step, request);
        results.push(result);

        this.progressManager.addMessage(
          stream.id,
          {
            type: 'system',
            content: `Step ${i + 1} (${step.name}) completed`,
            timestamp: new Date(),
            step_name: step.name,
            step_number: i + 1,
            severity: 'success',
            metadata: { result }
          }
        );

        // Check quality threshold
        if (step.quality_threshold && this.calculateQualityScore(result) < step.quality_threshold) {
          throw new Error(`Quality threshold not met for step: ${step.name}`);
        }
      } catch (error) {
        this.progressManager.addToolMessage(
          stream.id,
          step.tool || 'unknown',
          step.name,
          undefined,
          error as Error
        );
        throw error;
      }
    }

    this.progressManager.completeExecution(stream.id, { results, skill: skill.name });
    return { success: true, results };
  }

  /**
   * Execute skill chain
   */
  private async executeChain(
    chainId: string,
    user_id: string,
    sessionId: string
  ): Promise<any> {
    console.log(`Executing chain: ${chainId}`);

    const stream = this.progressManager.createStream(sessionId, userId);
    
    try {
      const execution = await this.chainManager.executeChain(chainId, this.agent.getContext(), (progress) => {
        this.progressManager.addMessage(stream.id, {
          type: 'progress',
          content: progress.chain_data?.description || `Chain progress: ${progress.current_step}/${progress.total_steps}`,
          timestamp: new Date(),
          metadata: progress.chain_data
        });
      });

      this.progressManager.completeExecution(stream.id, execution.results);
      return execution.results;
    } catch (error) {
      this.progressManager.failExecution(stream.id, error as Error);
      throw error;
    }
  }

  /**
   * Execute autonomously
   */
  private async executeAutonomously(
    request: string,
    user_id: string,
    sessionId: string
  ): Promise<any> {
    console.log(`Executing autonomously: ${request}`);

    const stream = this.progressManager.createStream(sessionId, userId);

    try {
      const plan = await this.agent.processRequest(request);
      if (plan && plan.steps.length > 0) {
        this.progressManager.startExecution(stream.id, 'autonomous');
        
        await this.agent.executePlan(plan);
        
        this.progressManager.completeExecution(stream.id, { results: [] });
        return { results: [] };
      }
    } catch (error) {
      this.progressManager.failExecution(stream.id, error as Error);
      throw error;
    }
  }

  /**
   * Find matching chain for request
   */
  private findMatchingChain(request: string): any {
    const chains = this.chainManager.getAllChains();
    
    // Simple keyword matching
    for (const chain of chains) {
      if (this.matchesTrigger(request, [chain.name.toLowerCase()])) {
        return chain;
      }
    }
    
    return null;
  }

  /**
   * Check if request matches trigger patterns
   */
  private matchesTrigger(request: string, patterns: string[]): boolean {
    const lowerRequest = request.toLowerCase();
    return patterns.some(pattern => lowerRequest.includes(pattern.toLowerCase()));
  }

  /**
   * Mock step execution (would integrate with actual tools)
   */
  private async mockStepExecution(step: any, request: string): Promise<any> {
    // Simulate step execution time
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));

    return {
      step: step.name,
      tool: step.tool,
      result: `Mock result for ${step.name}`,
      quality_score: 85 + Math.random() * 15,
      execution_time: Math.random() * 2000 + 500,
      metadata: {
        request,
        timestamp: new Date()
      }
    };
  }

  /**
   * Calculate quality score
   */
  private calculateQualityScore(result: any): number {
    return result.quality_score || 85;
  }

  /**
   * Get user memory
   */
  getUserMemory(user_id: string): any {
    return this.memoryManager.getMemory(userId);
  }

  /**
   * Update user memory
   */
  async updateUserMemory(user_id: string, updates: any): Promise<any> {
    return await this.memoryManager.updateMemory(userId, updates);
  }

  /**
   * Get custom skills
   */
  getCustomSkills(user_id: string): any[] {
    return this.customSkillManager.getUserSkills(userId);
  }

  /**
   * Create custom skill
   */
  async createCustomSkill(user_id: string, skillData: any): Promise<any> {
    return this.customSkillManager.createSkill(userId, skillData);
  }

  /**
   * Get progress stream
   */
  getProgressStream(streamId: string): any {
    return this.progressManager.getStream(streamId);
  }

  /**
   * Subscribe to progress updates
   */
  subscribeToProgress(streamId: string, callback: (message: any) => void): string {
    return this.progressManager.subscribe(streamId, callback);
  }

  /**
   * Get system statistics
   */
  getSystemStats(userId?: string): any {
    const memoryStats = userId ? this.memoryManager.getMemoryStats(userId) : null;
    const skillStats = { total_skills: 0, public_skills: 0, private_skills: 0 };
    const activeStreams = this.progressManager.getActiveStreams();

    return {
      memory: memoryStats,
      skills: skillStats,
      active_streams: activeStreams.length,
      registered_chains: this.chainManager.getAllChains().length,
      available_tools: Object.keys(agentTools).length,
      system_health: 'operational'
    };
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    this.progressManager.destroy();
    await this.memoryManager.cleanupOldMemories();
    // CustomSkillManager doesn't have cleanupOldSkills method
    // if (this.customSkillManager.cleanupOldSkills) {
    //   await this.customSkillManager.cleanupOldSkills();
    // }
  }
}

export default DesignOSAgentSystem;
