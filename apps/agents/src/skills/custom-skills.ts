/**
 * DesignOS Agent Custom Skills System
 * 
 * This file implements the custom skills system that allows users to create
 * their own skills and add them to their agent.
 */

import { z } from 'zod';
import { AgentSkill, AgentContext } from '../core/agent';

// Skill Types
export interface CustomSkill {
  id: string;
  name: string;
  trigger_patterns: string[];
  author: string;
  description: string;
  dna: SkillDNA;
  brand_kit: BrandKit;
  custom_steps?: CustomStep[];
  quality_criteria?: Record<string, number>;
  version: string;
  created_at: Date;
  updated_at: Date;
  usage_count: number;
  success_rate: number;
  is_public: boolean;
  tags: string[];
  category: 'design' | 'development' | 'marketing' | 'analysis' | 'utility';
}

export interface SkillDNA {
  always_use: string[];
  always_include: string[];
  never_use: string[];
  design_principles?: string[];
  workflow_preferences?: string[];
}

export interface BrandKit {
  primary_color?: string;
  secondary_color?: string;
  background_color?: string;
  fonts?: string[];
  accent_colors?: string[];
  spacing_scale?: number;
  border_radius?: number;
  shadow_preferences?: string[];
  performance_colors?: Record<string, string>;
}

export interface CustomStep {
  id: string;
  name: string;
  description: string;
  tool?: string;
  parameters?: Record<string, any>;
  depends_on?: string[];
  quality_threshold?: number;
  max_retries?: number;
  timeout?: number;
  custom_logic?: string; // JavaScript code for custom logic
}

export interface SkillTemplate {
  name: string;
  description: string;
  category: CustomSkill['category'];
  template: string;
  variables: SkillVariable[];
  example_usage: string;
}

export interface SkillVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description: string;
  default_value?: any;
  required: boolean;
  validation?: z.ZodSchema;
}

// Skill Manager Class
export class CustomSkillManager {
  private skills: Map<string, CustomSkill> = new Map();
  private templates: Map<string, SkillTemplate> = new Map();
  private persistenceEnabled: boolean;
  private storageKey = 'designos_custom_skills';

  constructor(persistenceEnabled: boolean = true) {
    this.persistenceEnabled = persistenceEnabled;
    this.loadSkills();
    this.loadTemplates();
  }

  /**
   * Create a new custom skill
   */
  async createSkill(
    user_id: string,
    skillData: Omit<CustomSkill, 'id' | 'created_at' | 'updated_at' | 'usage_count' | 'success_rate'>
  ): Promise<CustomSkill> {
    const skill: CustomSkill = {
      id: `skill_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      created_at: new Date(),
      updated_at: new Date(),
      usage_count: 0,
      success_rate: 0,
      ...skillData
    };

    this.skills.set(skill.id, skill);
    
    if (this.persistenceEnabled) {
      await this.saveSkills();
    }

    return skill;
  }

  /**
   * Update an existing skill
   */
  async updateSkill(
    skillId: string,
    updates: Partial<CustomSkill>
  ): Promise<CustomSkill | null> {
    const existingSkill = this.skills.get(skillId);
    if (!existingSkill) return null;

    const updatedSkill: CustomSkill = {
      ...existingSkill,
      ...updates,
      updated_at: new Date()
    };

    this.skills.set(skillId, updatedSkill);
    
    if (this.persistenceEnabled) {
      await this.saveSkills();
    }

    return updatedSkill;
  }

  /**
   * Delete a skill
   */
  async deleteSkill(skillId: string): Promise<boolean> {
    const deleted = this.skills.delete(skillId);
    
    if (deleted && this.persistenceEnabled) {
      await this.saveSkills();
    }

    return deleted;
  }

  /**
   * Get skill by ID
   */
  getSkill(skillId: string): CustomSkill | null {
    return this.skills.get(skillId) || null;
  }

  /**
   * Get all skills for a user
   */
  getUserSkills(user_id: string): CustomSkill[] {
    return Array.from(this.skills.values())
      .filter(skill => skill.author === user_id);
  }

  /**
   * Get all public skills
   */
  getPublicSkills(): CustomSkill[] {
    return Array.from(this.skills.values())
      .filter(skill => skill.is_public);
  }

  /**
   * Search skills
   */
  searchSkills(query: string, filters?: {
    category?: CustomSkill['category'];
    tags?: string[];
    author?: string;
    is_public?: boolean;
  }): CustomSkill[] {
    const lowerQuery = query.toLowerCase();
    
    return Array.from(this.skills.values())
      .filter(skill => {
        // Apply filters
        if (filters?.category && skill.category !== filters.category) return false;
        if (filters?.author && skill.author !== filters.author) return false;
        if (filters?.is_public !== undefined && skill.is_public !== filters.is_public) return false;
        if (filters?.tags && !filters.tags.some(tag => skill.tags.includes(tag))) return false;
        
        // Search query
        return (
          skill.name.toLowerCase().includes(lowerQuery) ||
          skill.description.toLowerCase().includes(lowerQuery) ||
          skill.trigger_patterns.some(pattern => pattern.toLowerCase().includes(lowerQuery)) ||
          skill.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
        );
      })
      .sort((a, b) => {
        // Sort by relevance (name matches first, then description)
        const aNameMatch = a.name.toLowerCase().includes(lowerQuery);
        const bNameMatch = b.name.toLowerCase().includes(lowerQuery);
        
        if (aNameMatch && !bNameMatch) return -1;
        if (!aNameMatch && bNameMatch) return 1;
        
        return b.updated_at.getTime() - a.updated_at.getTime();
      });
  }

  /**
   * Create skill from template
   */
  async createSkillFromTemplate(
    user_id: string,
    templateId: string,
    variables: Record<string, any>,
    customizations?: Partial<CustomSkill>
  ): Promise<CustomSkill | null> {
    const template = this.templates.get(templateId);
    if (!template) return null;

    // Process template with variables
    let processedTemplate = template.template;
    for (const [key, value] of Object.entries(variables)) {
      processedTemplate = processedTemplate.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
    }

    try {
      // Parse the processed template
      const skillData = JSON.parse(processedTemplate);
      
      const skill: CustomSkill = {
        id: `skill_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        author: user_id,
        created_at: new Date(),
        updated_at: new Date(),
        usage_count: 0,
        success_rate: 0,
        ...skillData,
        ...customizations
      };

      // Validate required fields
      if (!this.validateSkill(skill)) {
        throw new Error('Invalid skill data');
      }

      this.skills.set(skill.id, skill);
      
      if (this.persistenceEnabled) {
        await this.saveSkills();
      }

      return skill;
    } catch (error) {
      throw new Error(`Failed to create skill from template: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Update skill usage statistics
   */
  async updateSkillUsage(skillId: string, success: boolean): Promise<void> {
    const skill = this.skills.get(skillId);
    if (!skill) return;

    skill.usage_count++;
    const totalSuccess = skill.success_rate * (skill.usage_count - 1) + (success ? 1 : 0);
    skill.success_rate = totalSuccess / skill.usage_count;
    skill.updated_at = new Date();

    if (this.persistenceEnabled) {
      await this.saveSkills();
    }
  }

  /**
   * Convert custom skill to agent skill format
   */
  toAgentSkill(customSkill: CustomSkill): AgentSkill {
    return {
      name: customSkill.name,
      trigger_patterns: customSkill.trigger_patterns,
      author: customSkill.author,
      description: customSkill.description,
      dna: customSkill.dna,
      brand_kit: customSkill.brand_kit,
      custom_steps: customSkill.custom_steps,
      quality_criteria: customSkill.quality_criteria
    };
  }

  /**
   * Validate skill data
   */
  private validateSkill(skill: any): boolean {
    const requiredFields = ['name', 'trigger_patterns', 'author', 'description', 'dna'];
    
    for (const field of requiredFields) {
      if (!skill[field]) {
        return false;
      }
    }

    // Validate DNA structure
    if (!skill.dna || typeof skill.dna !== 'object') {
      return false;
    }

    const dnaFields = ['always_use', 'always_include', 'never_use'];
    for (const field of dnaFields) {
      if (!Array.isArray(skill.dna[field])) {
        return false;
      }
    }

    // Validate trigger patterns
    if (!Array.isArray(skill.trigger_patterns) || skill.trigger_patterns.length === 0) {
      return false;
    }

    return true;
  }

  /**
   * Save skills to persistent storage
   */
  private async saveSkills(): Promise<void> {
    try {
      const skillsArray = Array.from(this.skills.entries()).map(([id, skill]) => ({
        ...skill
      }));
      
      localStorage.setItem(this.storageKey, JSON.stringify(skillsArray));
    } catch (error) {
      console.warn('Failed to save custom skills:', error);
    }
  }

  /**
   * Load skills from persistent storage
   */
  private loadSkills(): void {
    if (!this.persistenceEnabled) return;

    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const skillsArray = JSON.parse(stored);
        skillsArray.forEach((skillData: any) => {
          this.skills.set(skillData.id, {
            ...skillData,
            created_at: new Date(skillData.created_at),
            updated_at: new Date(skillData.updated_at)
          });
        });
      }
    } catch (error) {
      console.warn('Failed to load custom skills:', error);
    }
  }

  /**
   * Load templates
   */
  private loadTemplates(): void {
    // Built-in templates
    const builtInTemplates: SkillTemplate[] = [
      {
        name: 'Dark SaaS Expert',
        description: 'Specializes in modern dark-themed SaaS applications with blue-purple gradients',
        category: 'design',
        template: JSON.stringify({
          name: '{{skillName}}',
          trigger_patterns: ['{{triggerPatterns}}'],
          author: '{{author}}',
          description: '{{description}}',
          dna: {
            always_use: ['dark theme', 'glassmorphism', 'hero animations'],
            always_include: ['testimonial section', 'pricing table', 'feature cards'],
            never_use: ['light backgrounds', 'green colors', 'rounded display fonts']
          },
          brand_kit: {
            primary_color: '{{primaryColor}}',
            secondary_color: '{{secondaryColor}}'
          },
          variables: [
            { name: 'accentColor2', type: 'string', description: 'Second accent color', default_value: '#EF4444' },
            { name: 'primaryFont', type: 'string', description: 'Primary font', default_value: 'Inter' }
          ]
        }),
        variables: [
          { name: 'skillName', type: 'string', description: 'Name of the skill', required: true },
          { name: 'triggerPatterns', type: 'array', description: 'Trigger patterns', required: true },
          { name: 'author', type: 'string', description: 'Author name', required: true },
          { name: 'description', type: 'string', description: 'Skill description', required: true },
          { name: 'primaryColor', type: 'string', description: 'Primary color', required: false },
          { name: 'secondaryColor', type: 'string', description: 'Secondary color', required: false }
        ],
        example_usage: 'Create an e-commerce site with product focus'
      }
    ];

    builtInTemplates.forEach(template => {
      this.templates.set(template.name, template);
    });
  }

  /**
   * Get all templates
   */
  getTemplates(): SkillTemplate[] {
    return Array.from(this.templates.values());
  }

  /**
   * Get template by name
   */
  getTemplate(name: string): SkillTemplate | null {
    return this.templates.get(name) || null;
  }

  /**
   * Get skill statistics
   */
  getSkillStats(user_id?: string): any {
    const skills = user_id 
      ? this.getUserSkills(user_id)
      : Array.from(this.skills.values());

    return {
      total_skills: skills.length,
      public_skills: skills.filter(s => s.is_public).length,
      private_skills: skills.filter(s => !s.is_public).length,
      categories: this.getCategoryDistribution(skills),
      average_usage: skills.reduce((sum, s) => sum + s.usage_count, 0) / skills.length,
      average_success_rate: skills.reduce((sum, s) => sum + s.success_rate, 0) / skills.length,
      most_used_skills: skills.sort((a, b) => b.usage_count - a.usage_count).slice(0, 5),
      recently_updated: skills.sort((a, b) => b.updated_at.getTime() - a.updated_at.getTime()).slice(0, 5)
    };
  }

  /**
   * Get category distribution
   */
  private getCategoryDistribution(skills: CustomSkill[]): Record<string, number> {
    return skills.reduce((dist: Record<string, number>, skill: CustomSkill) => {
      dist[skill.category] = (dist[skill.category] || 0) + 1;
      return dist;
    }, {} as Record<string, number>);
  }

  /**
   * Export skill
   */
  exportSkill(skillId: string): string | null {
    const skill = this.skills.get(skillId);
    if (!skill) return null;

    return JSON.stringify(skill, null, 2);
  }

  /**
   * Import skill
   */
  async importSkill(skillJson: string, user_id?: string): Promise<CustomSkill | null> {
    try {
      const skillData = JSON.parse(skillJson);
      
      // Validate imported skill
      if (!this.validateSkill(skillData)) {
        throw new Error('Invalid skill data');
      }

      // Override author if provided
      if (user_id) {
        skillData.author = user_id;
      }

      const skill: CustomSkill = {
        id: `skill_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        created_at: new Date(),
        updated_at: new Date(),
        usage_count: 0,
        success_rate: 0,
        ...skillData
      };

      this.skills.set(skill.id, skill);
      
      if (this.persistenceEnabled) {
        await this.saveSkills();
      }

      return skill;
    } catch (error) {
      console.error('Failed to import skill:', error);
      return null;
    }
  }

  /**
   * Cleanup old skills
   */
  async cleanupOldSkills(maxAge: number = 90 * 24 * 60 * 60 * 1000): Promise<void> {
    const cutoff = Date.now() - maxAge;
    
    for (const [skillId, skill] of this.skills.entries()) {
      if (skill.updated_at.getTime() < cutoff && skill.usage_count === 0) {
        this.skills.delete(skillId);
      }
    }
    
    if (this.persistenceEnabled) {
      await this.saveSkills();
    }
  }
}

export default CustomSkillManager;
