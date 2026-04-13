/**
 * DesignOS Agent Cross-Skill Chaining System
 * 
 * This file implements the cross-skill chaining system that allows agents to
 * chain multiple skills together for complex multi-step tasks.
 */

import { z } from 'zod';
import { AgentContext, AgentStep, AgentSkill } from '../core/agent';
import { QualityScorer, QualityReport } from '../quality/scorer';

// Chain Types
export interface SkillChain {
  id: string;
  chain_id?: string;
  name: string;
  description: string;
  skills: string[];
  execution_order: 'sequential' | 'parallel' | 'conditional';
  conditions?: ChainCondition[];
  context_passing: ContextPassingConfig;
  error_handling: ErrorHandlingConfig;
}

export interface ChainCondition {
  type: 'skill_success' | 'quality_threshold' | 'context_value' | 'custom';
  skill?: string;
  operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'not_contains';
  value: any;
  action: 'continue' | 'skip_next' | 'retry' | 'abort_chain';
}

export interface ContextPassingConfig {
  mode: 'full' | 'filtered' | 'selective';
  include_fields?: string[];
  exclude_fields?: string[];
  transform_functions?: Record<string, (context: any) => any>;
}

export interface ErrorHandlingConfig {
  strategy: 'retry' | 'skip' | 'abort' | 'fallback' | 'custom';
  max_retries: number;
  fallback_skills?: string[];
  custom_handler?: (error: Error, context: AgentContext) => Promise<any>;
}

export interface ChainExecution {
  id: string;
  chain_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused';
  current_step: number;
  total_steps: number;
  results: Record<string, any>;
  execution_context: AgentContext;
  chain_data: Record<string, any>;
  start_time: Date;
  end_time?: Date;
  error?: Error;
}

export interface SkillTransition {
  from_skill: string;
  to_skill: string;
  condition?: (context: AgentContext, result: any) => boolean;
  context_transform?: (context: AgentContext, result: any) => AgentContext;
  data_mapping?: Record<string, string>;
}

// Skill Chain Manager Class
export class SkillChainManager {
  private chains: Map<string, SkillChain> = new Map();
  private executions: Map<string, ChainExecution> = new Map();
  private transitions: Map<string, SkillTransition[]> = new Map();
  private qualityScorer: QualityScorer;

  constructor(qualityScorer?: QualityScorer) {
    this.qualityScorer = qualityScorer || new QualityScorer();
  }

  /**
   * Register a new skill chain
   */
  registerChain(chain: SkillChain): void {
    this.chains.set(chain.id, chain);
    
    // Register transitions if defined
    for (let i = 0; i < chain.skills.length - 1; i++) {
      const fromSkill = chain.skills[i];
      const toSkill = chain.skills[i + 1];
      
      if (!this.transitions.has(fromSkill)) {
        this.transitions.set(fromSkill, []);
      }
      
      this.transitions.get(fromSkill)!.push({
        from_skill: fromSkill,
        to_skill: toSkill,
        data_mapping: this.generateDataMapping(fromSkill, toSkill)
      });
    }
  }

  /**
   * Execute a skill chain
   */
  async executeChain(
    chainId: string, 
    initialContext: AgentContext,
    progressCallback?: (execution: ChainExecution) => void
  ): Promise<ChainExecution> {
    const chain = this.chains.get(chainId);
    if (!chain) {
      throw new Error(`Chain ${chainId} not found`);
    }

    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const execution: ChainExecution = {
      id: executionId,
      chain_id: chainId,
      status: 'pending',
      current_step: 0,
      total_steps: chain.skills.length,
      results: {},
      execution_context: { ...initialContext },
      chain_data: {},
      start_time: new Date()
    };

    this.executions.set(executionId, execution);
    
    if (progressCallback) {
      progressCallback(execution);
    }

    try {
      execution.status = 'running';
      
      if (chain.execution_order === 'sequential') {
        await this.executeSequential(chain, execution, progressCallback);
      } else if (chain.execution_order === 'parallel') {
        await this.executeParallel(chain, execution, progressCallback);
      } else if (chain.execution_order === 'conditional') {
        await this.executeConditional(chain, execution, progressCallback);
      }

      execution.status = 'completed';
      execution.end_time = new Date();
      
    } catch (error) {
      execution.status = 'failed';
      execution.error = error instanceof Error ? error : new Error(String(error));
      execution.end_time = new Date();
      
      // Apply error handling strategy
      await this.handleError(chain, execution, error as Error);
    }

    if (progressCallback) {
      progressCallback(execution);
    }

    return execution;
  }

  /**
   * Execute skills sequentially
   */
  private async executeSequential(
    chain: SkillChain,
    execution: ChainExecution,
    progressCallback?: (execution: ChainExecution) => void
  ): Promise<void> {
    for (let i = 0; i < chain.skills.length; i++) {
      const skillName = chain.skills[i];
      execution.current_step = i + 1;
      
      if (progressCallback) {
        progressCallback(execution);
      }

      // Check conditions before executing skill
      if (!this.checkConditions(chain.conditions || [], skillName, execution)) {
        continue;
      }

      // Execute skill
      const result = await this.executeSkill(skillName, execution.execution_context);
      execution.results[skillName] = result;

      // Update context for next skill
      execution.execution_context = await this.updateContext(
        execution.execution_context,
        skillName,
        result,
        chain.context_passing
      );

      // Check quality if threshold is specified
      const qualityCondition = chain.conditions?.find(
        c => c.type === 'quality_threshold' && c.skill === skillName
      );
      
      if (qualityCondition) {
        const quality = await this.qualityScorer.assessQuality(result, execution.execution_context);
        if (!this.evaluateCondition(qualityCondition, quality.score, execution)) {
          throw new Error(`Quality threshold not met for skill ${skillName}`);
        }
      }
    }
  }

  /**
   * Execute skills in parallel
   */
  private async executeParallel(
    chain: SkillChain,
    execution: ChainExecution,
    progressCallback?: (execution: ChainExecution) => void
  ): Promise<void> {
    const skillPromises = chain.skills.map(async (skillName, index) => {
      // Check conditions before executing skill
      if (!this.checkConditions(chain.conditions || [], skillName, execution)) {
        return { skill: skillName, result: null, skipped: true };
      }

      try {
        const result = await this.executeSkill(skillName, execution.execution_context);
        return { skill: skillName, result, skipped: false };
      } catch (error) {
        return { skill: skillName, result: null, error: error instanceof Error ? error : new Error(String(error)), skipped: false };
      }
    });

    const results = await Promise.all(skillPromises);
    
    // Store results
    results.forEach(({ skill, result, skipped, error }) => {
      if (!skipped && !error) {
        execution.results[skill] = result;
      } else if (error) {
        execution.results[skill] = { error: error.message };
      }
    });

    // Update context with combined results
    execution.execution_context = await this.mergeContexts(
      execution.execution_context,
      results,
      chain.context_passing
    );
  }

  /**
   * Execute skills with conditional logic
   */
  private async executeConditional(
    chain: SkillChain,
    execution: ChainExecution,
    progressCallback?: (execution: ChainExecution) => void
  ): Promise<void> {
    for (let i = 0; i < chain.skills.length; i++) {
      const skillName = chain.skills[i];
      execution.current_step = i + 1;
      
      if (progressCallback) {
        progressCallback(execution);
      }

      // Check if we should skip this skill based on conditions
      const shouldSkip = !this.checkConditions(chain.conditions || [], skillName, execution);
      if (shouldSkip) {
        continue;
      }

      // Check transitions to see if we should jump to a different skill
      const transition = this.findTransition(skillName, execution);
      const nextSkill = transition?.to_skill || skillName;

      // Execute the skill
      const result = await this.executeSkill(nextSkill, execution.execution_context);
      execution.results[nextSkill] = result;

      // Update context
      execution.execution_context = await this.updateContext(
        execution.execution_context,
        nextSkill,
        result,
        chain.context_passing
      );

      // Apply context transformation if transition defines one
      if (transition?.context_transform) {
        execution.execution_context = await transition.context_transform(execution.execution_context, result);
      }
    }
  }

  /**
   * Execute a single skill
   */
  private async executeSkill(skillName: string, context: AgentContext): Promise<any> {
    const skill = context.skills.get(skillName);
    if (!skill) {
      throw new Error(`Skill ${skillName} not found in context`);
    }

    // This would integrate with the actual skill execution system
    // For now, return a mock result
    return {
      skill_name: skillName,
      execution_time: Math.random() * 2000,
      result: `Mock result from ${skillName}`,
      quality_score: 85 + Math.random() * 15,
      metadata: {
        executed_at: new Date().toISOString(),
        context_used: context.sessionId
      }
    };
  }

  /**
   * Check if conditions are met for skill execution
   */
  private checkConditions(
    conditions: ChainCondition[],
    skillName: string,
    execution: ChainExecution
  ): boolean {
    for (const condition of conditions) {
      if (condition.skill && condition.skill !== skillName) {
        continue;
      }

      let conditionMet = false;

      switch (condition.type) {
        case 'skill_success':
          const skillResult = execution.results[condition.skill || skillName];
          conditionMet = skillResult && !skillResult.error;
          break;

        case 'quality_threshold':
          const qualityResult = execution.results[condition.skill || skillName];
          conditionMet = qualityResult && 
            qualityResult.quality_score >= condition.value;
          break;

        case 'context_value':
          const contextValue = this.getContextValue(
            execution.execution_context, 
            condition.value.field
          );
          conditionMet = this.evaluateCondition(
            condition, 
            contextValue, 
            execution
          );
          break;

        case 'custom':
          // Custom conditions would be implemented by the user
          conditionMet = true;
          break;
      }

      if (!conditionMet) {
        return false;
      }
    }

    return true;
  }

  /**
   * Evaluate a condition
   */
  private evaluateCondition(
    condition: ChainCondition,
    actualValue: any,
    execution: ChainExecution
  ): boolean {
    switch (condition.operator) {
      case 'equals':
        return actualValue === condition.value;
      case 'greater_than':
        return actualValue > condition.value;
      case 'less_than':
        return actualValue < condition.value;
      case 'contains':
        return String(actualValue).includes(String(condition.value));
      case 'not_contains':
        return !String(actualValue).includes(String(condition.value));
      default:
        return false;
    }
  }

  /**
   * Update context with skill result
   */
  private async updateContext(
    context: AgentContext,
    skillName: string,
    result: any,
    config: ContextPassingConfig
  ): Promise<AgentContext> {
    const updatedContext = { ...context };
    
    if (config.mode === 'full') {
      updatedContext.memory = {
        user_id: updatedContext.user_id,
        preferences: updatedContext.memory.preferences,
        history: updatedContext.memory.history,
        context: {
          ...updatedContext.memory.context,
          [skillName]: result
        },
        last_updated: new Date()
      };
    } else if (config.mode === 'filtered') {
      const filtered = this.filterResult(result, config);
      updatedContext.memory = {
        user_id: updatedContext.user_id,
        preferences: updatedContext.memory.preferences,
        history: updatedContext.memory.history,
        context: {
          ...updatedContext.memory.context,
          [skillName]: filtered
        },
        last_updated: new Date()
      };
    } else if (config.mode === 'selective') {
      const selective: any = {};
      if (config.include_fields) {
        config.include_fields.forEach((field: string) => {
          if (result[field] !== undefined) {
            selective[field] = result[field];
          }
        });
      }
      updatedContext.memory = {
        user_id: updatedContext.user_id,
        preferences: updatedContext.memory.preferences,
        history: updatedContext.memory.history,
        context: {
          ...updatedContext.memory.context,
          [skillName]: selective
        },
        last_updated: new Date()
      };
    }

    // Apply transform functions if defined
    if (config.transform_functions && config.transform_functions[skillName]) {
      updatedContext.memory.context[skillName] = 
        config.transform_functions[skillName](updatedContext.memory.context[skillName]);
    }

    return updatedContext;
  }

  /**
   * Merge contexts from parallel execution
   */
  private async mergeContexts(
    baseContext: AgentContext,
    results: any[],
    config: ContextPassingConfig
  ): Promise<AgentContext> {
    const mergedContext = { ...baseContext };

    results.forEach(({ skill, result, skipped, error }: { skill: string; result: any; skipped: boolean; error: any }) => {
      if (!skipped && !error && result) {
        if (config.mode === 'full') {
          mergedContext.memory.context = {
            ...mergedContext.memory.context,
            [skill]: result
          };
        } else {
          // Apply filtering for other modes
          const filtered = this.filterResult(result, config);
          mergedContext.memory.context = {
            ...mergedContext.memory.context,
            [skill]: filtered
          };
        }
      }
    });

    return mergedContext;
  }

  /**
   * Filter result based on context passing config
   */
  private filterResult(result: any, config: ContextPassingConfig): any {
    if (config.mode === 'filtered') {
      if (config.include_fields) {
        const filtered: any = {};
        config.include_fields.forEach((field: string) => {
          if (result[field] !== undefined) {
            filtered[field] = result[field];
          }
        });
        return filtered;
      } else if (config.exclude_fields) {
        const filtered: any = {};
        Object.keys(result).forEach((key: string) => {
          if (!config.exclude_fields!.includes(key)) {
            filtered[key] = result[key];
          }
        });
        return filtered;
      }
    }

    return result;
  }

  /**
   * Handle errors during chain execution
   */
  private async handleError(
    chain: SkillChain,
    execution: ChainExecution,
    error: Error
  ): Promise<void> {
    switch (chain.error_handling.strategy) {
      case 'retry':
        if (execution.current_step < chain.error_handling.max_retries) {
          // Retry the entire chain
          await this.executeChain(chain.id, execution.execution_context);
        }
        break;

      case 'skip':
        // Skip the failed skill and continue
        console.warn(`Skill failed, skipping: ${error.message}`);
        break;

      case 'fallback':
        // Execute fallback skills
        if (chain.error_handling.fallback_skills) {
          for (const fallbackSkill of chain.error_handling.fallback_skills) {
            try {
              await this.executeSkill(fallbackSkill, execution.execution_context);
            } catch (fallbackError) {
              console.error(`Fallback skill ${fallbackSkill} also failed:`, fallbackError);
            }
          }
        }
        break;

      case 'abort':
        // Chain already marked as failed
        break;

      case 'custom':
        if (chain.error_handling.custom_handler) {
          await chain.error_handling.custom_handler(error, execution.execution_context);
        }
        break;
    }
  }

  /**
   * Find transition for current skill
   */
  private findTransition(skillName: string, execution: ChainExecution): SkillTransition | undefined {
    const transitions = this.transitions.get(skillName) || [];
    
    for (const transition of transitions) {
      if (transition.condition) {
        const lastResult = execution.results[skillName];
        if (transition.condition(execution.execution_context, lastResult)) {
          return transition;
        }
      } else {
        return transition;
      }
    }

    return undefined;
  }

  /**
   * Generate data mapping between skills
   */
  private generateDataMapping(fromSkill: string, toSkill: string): Record<string, string> {
    // This would analyze skill schemas to generate appropriate mappings
    // For now, return basic mappings
    return {
      'result': 'input',
      'quality_score': 'expected_quality',
      'metadata': 'context'
    };
  }

  /**
   * Get value from context using dot notation
   */
  private getContextValue(context: AgentContext, field: string): any {
    const parts = field.split('.');
    let value: any = context;
    
    for (const part of parts) {
      value = value?.[part];
    }
    
    return value;
  }

  /**
   * Get chain by ID
   */
  getChain(chainId: string): SkillChain | undefined {
    return this.chains.get(chainId);
  }

  /**
   * Get execution by ID
   */
  getExecution(executionId: string): ChainExecution | undefined {
    return this.executions.get(executionId);
  }

  /**
   * Get all registered chains
   */
  getAllChains(): SkillChain[] {
    return Array.from(this.chains.values());
  }

  /**
   * Get all active executions
   */
  getActiveExecutions(): ChainExecution[] {
    return Array.from(this.executions.values())
      .filter(exec => exec.status === 'running');
  }
}

// Predefined skill chains for common workflows
export const COMMON_CHAINS: SkillChain[] = [
  {
    id: 'complete_website_development',
    name: 'Complete Website Development',
    description: 'End-to-end website creation from concept to deployment',
    skills: [
      'research_inspiration',
      'design_generation',
      'accessibility_check',
      'performance_optimization',
      'quality_assurance',
      'export_code',
      'deploy_to_platform'
    ],
    execution_order: 'sequential',
    context_passing: {
      mode: 'filtered',
      include_fields: ['result', 'quality_score', 'metadata']
    },
    error_handling: {
      strategy: 'retry',
      max_retries: 2,
      fallback_skills: ['basic_design_generation']
    }
  },

  {
    id: 'design_improvement_cycle',
    name: 'Design Improvement Cycle',
    description: 'Iterative design improvement with quality feedback',
    skills: [
      'analyze_existing_design',
      'identify_improvements',
      'apply_improvements',
      'quality_check',
      'user_feedback_simulation'
    ],
    execution_order: 'conditional',
    conditions: [
      {
        type: 'quality_threshold',
        operator: 'greater_than',
        value: 85,
        action: 'continue'
      }
    ],
    context_passing: {
      mode: 'selective',
      include_fields: ['improvements', 'quality_metrics', 'feedback']
    },
    error_handling: {
      strategy: 'fallback',
      max_retries: 3,
      fallback_skills: ['manual_review']
    }
  },

  {
    id: 'multi_format_export',
    name: 'Multi-Format Export',
    description: 'Export design to multiple formats simultaneously',
    skills: [
      'export_html',
      'export_react',
      'export_vue',
      'export_css',
      'create_documentation'
    ],
    execution_order: 'parallel',
    context_passing: {
      mode: 'full'
    },
    error_handling: {
      strategy: 'skip',
      max_retries: 1
    }
  }
];

export default SkillChainManager;
