/**
 * DesignOS Agent Architecture - Core System
 * 
 * This file implements the core agent architecture with autonomous multi-step execution,
 * tool use, self-correction, cross-skill chaining, memory, and streaming progress.
 */

import { z } from 'zod';

// Core Types
export interface AgentMessage {
  id: string;
  type: 'user' | 'agent' | 'system' | 'tool' | 'progress';
  content: string;
  timestamp: Date;
  userId?: string;
  sessionId: string;
  metadata?: Record<string, any>;
}

export interface AgentStep {
  id: string;
  name: string;
  description: string;
  tool?: string;
  parameters?: Record<string, any>;
  depends_on?: string[];
  quality_threshold?: number;
  max_retries?: number;
  timeout?: number;
}

export interface AgentPlan {
  id: string;
  user_request: string;
  steps: AgentStep[];
  created_at: Date;
  estimated_duration: number;
  status: 'planning' | 'executing' | 'completed' | 'failed' | 'paused';
}

export interface AgentMemory {
  user_id: string;
  preferences: {
    styles: string[];
    industries: string[];
    frameworks: string[];
    color_schemes: string[];
    fonts: string[];
  };
  history: {
    requests: string[];
    feedback: Array<{
      request: string;
      rating: number;
      comments: string;
      timestamp: Date;
    }>;
    corrections: Array<{
      issue: string;
      solution: string;
      timestamp: Date;
    }>;
  };
  context: Record<string, any>;
  last_updated: Date;
}

export interface AgentTool {
  name: string;
  description: string;
  parameters: z.ZodSchema;
  execute: (params: any, context: AgentContext) => Promise<any>;
  category: 'search' | 'generation' | 'analysis' | 'export' | 'utility' | 'spatial' | 'synthesis' | 'animation' | 'style_dna';
}

export interface AgentSkill {
  name: string;
  trigger_patterns: string[];
  author: string;
  description: string;
  dna: {
    always_use: string[];
    always_include: string[];
    never_use: string[];
  };
  brand_kit: {
    primary_color?: string;
    secondary_color?: string;
    background_color?: string;
    fonts?: string[];
    accent_colors?: string[];
  };
  custom_steps?: AgentStep[];
  quality_criteria?: Record<string, number>;
}

export interface AgentContext {
  user_id: string;
  sessionId: string;
  memory: AgentMemory;
  plan?: AgentPlan;
  current_step?: number;
  tools: Map<string, AgentTool>;
  skills: Map<string, AgentSkill>;
  progress_callback?: (message: AgentMessage) => void;
  quality_score?: number;
  retry_count?: number;
}

export interface QualityResult {
  score: number;
  passed: boolean;
  issues: string[];
  suggestions: string[];
  metrics: Record<string, number>;
}

// Agent Core Class
export class DesignOSAgent {
  private context: AgentContext;
  private isExecuting = false;
  private executionQueue: AgentPlan[] = [];

  constructor(context: AgentContext) {
    this.context = context;
  }

  /**
   * Process a user request and create an execution plan
   */
  async processRequest(request: string): Promise<AgentPlan> {
    this.reportProgress('system', 'Planning execution steps...', { request });

    const plan = await this.createPlan(request);
    this.context.plan = plan;
    
    this.reportProgress('system', `Created plan with ${plan.steps.length} steps`, {
      planId: plan.id,
      estimatedDuration: plan.estimated_duration
    });

    return plan;
  }

  /**
   * Execute a plan autonomously
   */
  async executePlan(plan: AgentPlan): Promise<void> {
    if (this.isExecuting) {
      throw new Error('Agent is already executing a plan');
    }

    this.isExecuting = true;
    plan.status = 'executing';

    try {
      for (let i = 0; i < plan.steps.length; i++) {
        const step = plan.steps[i];
        this.context.current_step = i;

        // Check dependencies
        if (step.depends_on && step.depends_on.length > 0) {
          await this.checkDependencies(step.depends_on);
        }

        // Execute step with retry logic
        await this.executeStepWithRetry(step);
      }

      plan.status = 'completed';
      this.reportProgress('system', 'Plan execution completed successfully');
    } catch (error) {
      plan.status = 'failed';
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.reportProgress('system', `Plan execution failed: ${errorMessage}`, { error });
      throw error;
    } finally {
      this.isExecuting = false;
    }
  }

  /**
   * Create execution plan from user request
   */
  private async createPlan(request: string): Promise<AgentPlan> {
    const planId = `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Check for custom skill triggers
    const matchedSkill = this.findMatchingSkill(request);
    
    let steps: AgentStep[];

    if (matchedSkill) {
      steps = await this.createSkillBasedPlan(request, matchedSkill);
    } else {
      steps = await this.createDefaultPlan(request);
    }

    const estimatedDuration = steps.reduce((total, step) => total + (step.timeout || 30000), 0);

    return {
      id: planId,
      user_request: request,
      steps,
      created_at: new Date(),
      estimated_duration: estimatedDuration,
      status: 'planning'
    };
  }

  /**
   * Find matching custom skill based on trigger patterns
   */
  private findMatchingSkill(request: string): AgentSkill | null {
    const lowerRequest = request.toLowerCase();
    
    for (const skill of this.context.skills.values()) {
      for (const pattern of skill.trigger_patterns) {
        if (lowerRequest.includes(pattern.toLowerCase())) {
          return skill;
        }
      }
    }
    
    return null;
  }

  /**
   * Create plan based on custom skill
   */
  private async createSkillBasedPlan(request: string, skill: AgentSkill): Promise<AgentStep[]> {
    this.reportProgress('system', `Using custom skill: ${skill.name}`, { skill });

    if (skill.custom_steps) {
      return skill.custom_steps;
    }

    // Default skill-based steps
    return [
      {
        id: 'skill_analysis',
        name: 'Skill Analysis',
        description: `Analyze request using ${skill.name} skill`,
        tool: 'analyze_request',
        parameters: { request, skill: skill.name }
      },
      {
        id: 'skill_generation',
        name: 'Skill-Based Generation',
        description: `Generate content using ${skill.name} guidelines`,
        tool: 'generate_design',
        parameters: { 
          request,
          dna: skill.dna,
          brand_kit: skill.brand_kit
        },
        depends_on: ['skill_analysis']
      },
      {
        id: 'skill_quality_check',
        name: 'Skill Quality Check',
        description: `Validate output against ${skill.name} standards`,
        tool: 'quality_check',
        parameters: { 
          criteria: skill.quality_criteria || {},
          skill: skill.name
        },
        depends_on: ['skill_generation'],
        quality_threshold: 80,
        max_retries: 3
      }
    ];
  }

  /**
   * Create default execution plan
   */
  private async createDefaultPlan(request: string): Promise<AgentStep[]> {
    // Analyze request to determine required steps
    const analysis = await this.analyzeRequest(request);
    
    const steps: AgentStep[] = [];

    // Always start with request analysis
    steps.push({
      id: 'analyze_request',
      name: 'Analyze Request',
      description: 'Understand user requirements and constraints',
      tool: 'analyze_request',
      parameters: { request }
    });

    // Add steps based on request analysis
    if (analysis.needs_research) {
      steps.push({
        id: 'research',
        name: 'Research & Inspiration',
        description: 'Search for design inspiration and reference materials',
        tool: 'web_search',
        parameters: { query: analysis.search_query },
        depends_on: ['analyze_request']
      });
    }

    if (analysis.needs_design) {
      steps.push({
        id: 'generate_design',
        name: 'Generate Design',
        description: 'Create initial design based on requirements',
        tool: 'generate_design',
        parameters: { request, style: analysis.style },
        depends_on: analysis.needs_research ? ['research'] : ['analyze_request']
      });
    }

    if (analysis.needs_accessibility) {
      steps.push({
        id: 'accessibility_scan',
        name: 'Accessibility Scan',
        description: 'Check and fix accessibility issues',
        tool: 'accessibility_check',
        parameters: {},
        depends_on: ['generate_design']
      });
    }

    if (analysis.needs_optimization) {
      steps.push({
        id: 'performance_optimize',
        name: 'Performance Optimization',
        description: 'Optimize for performance and loading speed',
        tool: 'performance_optimize',
        parameters: {},
        depends_on: analysis.needs_accessibility ? ['accessibility_scan'] : ['generate_design']
      });
    }

    if (analysis.needs_export) {
      steps.push({
        id: 'export',
        name: 'Export Results',
        description: 'Export final design to requested format',
        tool: 'export',
        parameters: { format: analysis.export_format },
        depends_on: analysis.needs_optimization ? ['performance_optimize'] : ['generate_design']
      });
    }

    if (analysis.needs_deployment) {
      steps.push({
        id: 'deploy',
        name: 'Deploy to Platform',
        description: 'Deploy to GitHub or other platform',
        tool: 'deploy',
        parameters: { platform: analysis.deploy_platform },
        depends_on: ['export']
      });
    }

    // Add final quality check
    steps.push({
      id: 'final_quality_check',
      name: 'Final Quality Check',
      description: 'Comprehensive quality validation',
      tool: 'quality_check',
      parameters: { comprehensive: true },
      depends_on: analysis.needs_deployment ? ['deploy'] : 
                analysis.needs_export ? ['export'] :
                analysis.needs_optimization ? ['performance_optimize'] :
                analysis.needs_accessibility ? ['accessibility_scan'] :
                ['generate_design'],
      quality_threshold: 85,
      max_retries: 2
    });

    return steps;
  }

  /**
   * Analyze user request to determine execution requirements
   */
  private async analyzeRequest(request: string): Promise<any> {
    const lowerRequest = request.toLowerCase();
    
    return {
      needs_research: lowerRequest.includes('inspiration') || lowerRequest.includes('research') || lowerRequest.includes('reference'),
      needs_design: true, // Most requests need design
      needs_accessibility: lowerRequest.includes('accessible') || lowerRequest.includes('a11y'),
      needs_optimization: lowerRequest.includes('optimize') || lowerRequest.includes('performance'),
      needs_export: lowerRequest.includes('export') || lowerRequest.includes('download'),
      needs_deployment: lowerRequest.includes('deploy') || lowerRequest.includes('github') || lowerRequest.includes('push'),
      search_query: this.extractSearchQuery(request),
      style: this.extractStylePreference(request),
      export_format: this.extractExportFormat(request),
      deploy_platform: this.extractDeployPlatform(request)
    };
  }

  /**
   * Execute a single step with retry logic
   */
  private async executeStepWithRetry(step: AgentStep): Promise<void> {
    const maxRetries = step.max_retries || 2;
    let lastError: Error = new Error('Unknown error');

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        this.reportProgress('progress', `Executing step: ${step.name}`, {
          stepId: step.id,
          attempt: attempt + 1,
          maxRetries: maxRetries + 1
        });

        const result = await this.executeStep(step);

        // Quality check if threshold is specified
        if (step.quality_threshold) {
          const quality = await this.checkQuality(result, step);
          
          if (!quality.passed) {
            throw new Error(`Quality check failed: ${quality.issues.join(', ')}`);
          }

          this.context.quality_score = quality.score;
        }

        this.reportProgress('tool', `Step completed: ${step.name}`, {
          stepId: step.id,
          result: result
        });

        return; // Success, exit retry loop

      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        this.context.retry_count = attempt + 1;

        if (attempt < maxRetries) {
          this.reportProgress('system', `Step failed, retrying... (${attempt + 1}/${maxRetries + 1})`, {
            stepId: step.id,
            error: lastError.message
          });

          // Wait before retry with exponential backoff
          await this.delay(Math.pow(2, attempt) * 1000);
        }
      }
    }

    throw new Error(`Step ${step.name} failed after ${maxRetries + 1} attempts: ${lastError.message}`);
  }

  /**
   * Execute a single step
   */
  private async executeStep(step: AgentStep): Promise<any> {
    if (!step.tool) {
      throw new Error(`Step ${step.id} has no tool specified`);
    }

    const tool = this.context.tools.get(step.tool);
    if (!tool) {
      throw new Error(`Tool ${step.tool} not found`);
    }

    // Validate parameters
    const validatedParams = tool.parameters.parse(step.parameters || {});

    // Execute tool with timeout
    const timeout = step.timeout || 30000;
    return Promise.race([
      tool.execute(validatedParams, this.context),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error(`Step ${step.id} timed out after ${timeout}ms`)), timeout)
      )
    ]);
  }

  /**
   * Check step dependencies
   */
  private async checkDependencies(dependencies: string[]): Promise<void> {
    // In a real implementation, this would check if previous steps completed successfully
    for (const dep of dependencies) {
      const stepIndex = this.context.plan?.steps.findIndex(s => s.id === dep);
      if (stepIndex === undefined || stepIndex >= (this.context.current_step || 0)) {
        throw new Error(`Dependency ${dep} not satisfied`);
      }
    }
  }

  /**
   * Check quality of step result
   */
  private async checkQuality(result: any, step: AgentStep): Promise<QualityResult> {
    // This would integrate with the quality scoring system
    // For now, return a mock result
    return {
      score: 90,
      passed: true,
      issues: [],
      suggestions: [],
      metrics: {
        accessibility: 95,
        performance: 88,
        design_quality: 92
      }
    };
  }

  /**
   * Report progress to UI
   */
  private reportProgress(type: AgentMessage['type'], content: string, metadata?: Record<string, any>): void {
    if (this.context.progress_callback) {
      const message: AgentMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type,
        content,
        timestamp: new Date(),
        userId: this.context.user_id,
        sessionId: this.context.sessionId,
        metadata
      };

      this.context.progress_callback(message);
    }
  }

  // Utility methods
  private extractSearchQuery(request: string): string {
    // Extract search query from request
    const matches = request.match(/search for ["']([^"']+)["']/i);
    return matches ? matches[1] : request;
  }

  private extractStylePreference(request: string): string {
    const lowerRequest = request.toLowerCase();
    if (lowerRequest.includes('modern')) return 'modern';
    if (lowerRequest.includes('minimal')) return 'minimal';
    if (lowerRequest.includes('dark')) return 'dark';
    return 'default';
  }

  private extractExportFormat(request: string): string {
    const lowerRequest = request.toLowerCase();
    if (lowerRequest.includes('html')) return 'html';
    if (lowerRequest.includes('react')) return 'react';
    if (lowerRequest.includes('vue')) return 'vue';
    return 'html';
  }

  private extractDeployPlatform(request: string): string {
    const lowerRequest = request.toLowerCase();
    if (lowerRequest.includes('github')) return 'github';
    if (lowerRequest.includes('vercel')) return 'vercel';
    if (lowerRequest.includes('netlify')) return 'netlify';
    return 'github';
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Public methods for external interaction
  public addTool(tool: AgentTool): void {
    this.context.tools.set(tool.name, tool);
  }

  public addSkill(skill: AgentSkill): void {
    this.context.skills.set(skill.name, skill);
  }

  public updateMemory(memory: Partial<AgentMemory>): void {
    this.context.memory = { ...this.context.memory, ...memory, last_updated: new Date() };
  }

  public getContext(): AgentContext {
    return { ...this.context };
  }

  public isExecutingPlan(): boolean {
    return this.isExecuting;
  }

  public pauseExecution(): void {
    // Implementation for pausing execution
    if (this.context.plan) {
      this.context.plan.status = 'paused';
    }
  }

  public resumeExecution(): void {
    // Implementation for resuming execution
    if (this.context.plan && this.context.plan.status === 'paused') {
      this.context.plan.status = 'executing';
    }
  }
}

export default DesignOSAgent;
