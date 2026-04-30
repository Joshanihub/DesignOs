'use client'

/**
 * Comprehensive Data Provider V2 for DesignOS
 * Provides data-driven functionality for all 65+ pages with full CRUD operations
 * Separates user entities from configuration entities for better type safety
 */

import { createClient } from '@/utils/supabase/client'
import { z } from 'zod'
import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'

// Base entity for user-owned data
export interface UserEntity {
  id: string
  created_at: string
  updated_at: string
  user_id: string
}

// Base entity for system/configuration data
export interface SystemEntity {
  id: string
  created_at: string
  updated_at: string
  is_active: boolean
}

// User-owned entities
export interface Project extends UserEntity {
  name: string
  description: string
  slug: string
  framework: string
  category: string
  tags: string[]
  status: 'draft' | 'published' | 'archived'
  featured: boolean
  thumbnail?: string
  component_tree?: any
  metadata?: Record<string, any>
}

export interface AIGeneration extends UserEntity {
  prompt: string
  result: any
  framework: string
  style: string
  mode: string
  tokens_used: number
  generation_time: number
  status: 'pending' | 'completed' | 'failed'
}

export interface UserApiKey extends UserEntity {
  name: string
  provider: string
  key_hash: string
  last_used?: string
  usage_count: number
  is_active: boolean
}

export interface UserSession extends UserEntity {
  session_token: string
  device_fingerprint: string
  ip_address: string
  user_agent: string
  expires_at: string
  is_active: boolean
}

export interface SocialAccount extends UserEntity {
  provider: string
  provider_user_id: string
  provider_email: string
  provider_data: any
  is_connected: boolean
}

export interface Comment extends UserEntity {
  project_id: string
  content: string
  parent_id?: string
  is_edited: boolean
  likes_count: number
}

export interface ProjectVersion extends UserEntity {
  project_id: string
  version_number: number
  component_tree: any
  change_description: string
  is_current: boolean
}

export interface ProjectCollaborator extends UserEntity {
  project_id: string
  user_id: string
  role: 'owner' | 'admin' | 'editor' | 'viewer'
  invited_by: string
  status: 'pending' | 'accepted' | 'declined'
}

export interface GalleryDesign extends UserEntity {
  title: string
  description: string
  category: string
  tags: string[]
  thumbnail: string
  featured: boolean
  likes_count: number
  views_count: number
}

export interface DataRequest extends UserEntity {
  type: 'export' | 'delete'
  status: 'pending' | 'processing' | 'completed'
  requested_data: string[]
  processed_data?: any
  expires_at?: string
}

export interface UserConsent extends UserEntity {
  consent_type: string
  consent_given: boolean
  consent_date: string
  ip_address: string
  user_agent: string
}

export interface Organization extends UserEntity {
  name: string
  slug: string
  description: string
  logo?: string
  website?: string
  plan: 'free' | 'pro' | 'enterprise'
  max_users: number
  is_active: boolean
}

export interface OrganizationMember extends UserEntity {
  organization_id: string
  user_id: string
  role: 'owner' | 'admin' | 'editor' | 'viewer'
  invited_by: string
  status: 'pending' | 'accepted' | 'declined'
}

// System/configuration entities
export interface AIProvider extends SystemEntity {
  name: string
  display_name: string
  description: string
  rate_limit: number
  cost_per_token: number
  supported_models: string[]
}

export interface ColorTheme extends SystemEntity {
  name: string
  display_name: string
  colors: string[]
}

export interface DeploymentPlatform extends SystemEntity {
  name: string
  display_name: string
  description: string
  supported_formats: string[]
}

export interface DesignFramework extends SystemEntity {
  name: string
  display_name: string
  description: string
  supported_features: string[]
}

export interface DesignMode extends SystemEntity {
  name: string
  display_name: string
  description: string
}

export interface DesignStyle extends SystemEntity {
  name: string
  display_name: string
  description: string
}

export interface DesignTool extends SystemEntity {
  name: string
  display_name: string
  description: string
  icon: string
  category: string
}

export interface DevicePreset extends SystemEntity {
  name: string
  display_name: string
  width: number
  height: number
  device_type: string
}

export interface ExportOption extends SystemEntity {
  name: string
  display_name: string
  format: string
  description: string
}

export interface FAQ extends SystemEntity {
  question: string
  answer: string
  category: string
  order: number
}

export interface Feature extends SystemEntity {
  name: string
  display_name: string
  description: string
  icon: string
  category: string
}

export interface Industry extends SystemEntity {
  name: string
  display_name: string
  description: string
}

export interface PricingPlan extends SystemEntity {
  name: string
  display_name: string
  description: string
  price: number
  currency: string
  interval: 'monthly' | 'yearly'
  features: string[]
}

export interface QuickPrompt extends SystemEntity {
  text: string
  category: string
}

export interface ShuffleOption extends SystemEntity {
  name: string
  display_name: string
  description: string
}

export interface Testimonial extends SystemEntity {
  name: string
  role: string
  company: string
  content: string
  rating: number
  avatar?: string
}

export interface Component extends SystemEntity {
  name: string
  display_name: string
  description: string
  category: string
  code: string
  props: Record<string, any>
}

// Zod schemas for validation
export const ProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000),
  slug: z.string().min(1).max(255),
  framework: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
  status: z.enum(['draft', 'published', 'archived']),
  featured: z.boolean().default(false),
  thumbnail: z.string().optional(),
  component_tree: z.any().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
})

export const AIGenerationSchema = z.object({
  prompt: z.string().min(1),
  result: z.any(),
  framework: z.string(),
  style: z.string(),
  mode: z.string(),
  tokens_used: z.number(),
  generation_time: z.number(),
  status: z.enum(['pending', 'completed', 'failed']),
})

// Main data provider class
export class ComprehensiveDataProviderV2 {
  private _supabase: ReturnType<typeof createClient> | null = null

  private get supabase(): ReturnType<typeof createClient> {
    if (!this._supabase) {
      // Only create client when actually needed and in browser environment
      if (typeof window === 'undefined') {
        throw new Error('Supabase client can only be created in browser environment')
      }
      this._supabase = createClient()
    }
    return this._supabase
  }

  // Generic CRUD operations for user entities
  async createUserEntity<T extends UserEntity>(
    table: string,
    userId: string,
    data: Omit<T, keyof UserEntity | 'id'>
  ): Promise<T> {
    const { data: result, error } = await this.supabase
      .from(table)
      .insert({
        ...data,
        id: uuidv4(),
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error
    return result as T
  }

  async readUserEntities<T extends UserEntity>(
    table: string,
    id?: string,
    filters?: Record<string, any>,
    userId?: string
  ): Promise<T[]> {
    let query = this.supabase.from(table).select('*')

    if (id) {
      query = query.eq('id', id)
    }

    if (userId) {
      query = query.eq('user_id', userId)
    }

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          query = query.in(key, value)
        } else {
          query = query.eq(key, value)
        }
      })
    }

    const { data, error } = await query
    if (error) throw error
    return data as T[]
  }

  async updateUserEntity<T extends UserEntity>(
    table: string,
    id: string,
    data: Partial<Omit<T, keyof UserEntity>>,
    userId?: string
  ): Promise<T> {
    let query = this.supabase
      .from(table)
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { data: result, error } = await query.select().single()
    if (error) throw error
    return result as T
  }

  async deleteUserEntity(table: string, id: string, userId?: string): Promise<void> {
    let query = this.supabase.from(table).delete().eq('id', id)

    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { error } = await query
    if (error) throw error
  }

  // Generic CRUD operations for system entities
  async readSystemEntities<T extends SystemEntity>(
    table: string,
    id?: string,
    filters?: Record<string, any>
  ): Promise<T[]> {
    let query = this.supabase.from(table).select('*')

    if (id) {
      query = query.eq('id', id)
    }

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          query = query.in(key, value)
        } else {
          query = query.eq(key, value)
        }
      })
    }

    const { data, error } = await query
    if (error) throw error
    return data as T[]
  }

  // Project-specific operations
  async createProject(userId: string, projectData: Omit<Project, keyof UserEntity | 'id'>): Promise<Project> {
    return this.createUserEntity<Project>('projects', userId, projectData)
  }

  async getProjects(userId: string, filters?: Record<string, any>): Promise<Project[]> {
    return this.readUserEntities<Project>('projects', undefined, filters, userId)
  }

  async getProject(id: string, userId?: string): Promise<Project | null> {
    const projects = await this.readUserEntities<Project>('projects', id, undefined, userId)
    return projects[0] || null
  }

  async updateProject(id: string, data: Partial<Project>, userId?: string): Promise<Project> {
    const project = await this.updateUserEntity<Project>('projects', id, data, userId)
    if (userId && project.user_id !== userId) {
      throw new Error('Unauthorized: Cannot update project')
    }
    return project
  }

  async deleteProject(id: string, userId?: string): Promise<void> {
    const project = await this.getProject(id, userId)
    if (!project) throw new Error('Project not found')
    if (userId && project.user_id !== userId) {
      throw new Error('Unauthorized: Cannot delete project')
    }
    await this.deleteUserEntity('projects', id, userId)
  }

  // AI Generation operations
  async createAIGeneration(userId: string, generationData: Omit<AIGeneration, keyof UserEntity | 'id'>): Promise<AIGeneration> {
    return this.createUserEntity<AIGeneration>('ai_generations', userId, generationData)
  }

  async getAIGenerations(userId: string, limit = 50): Promise<AIGeneration[]> {
    return this.readUserEntities<AIGeneration>('ai_generations', undefined, undefined, userId)
      .then(generations => generations.slice(0, limit))
  }

  // User API Key operations
  async createApiKey(userId: string, keyData: Omit<UserApiKey, keyof UserEntity | 'id'>): Promise<UserApiKey> {
    return this.createUserEntity<UserApiKey>('user_api_keys', userId, keyData)
  }

  async getApiKeys(userId: string): Promise<UserApiKey[]> {
    return this.readUserEntities<UserApiKey>('user_api_keys', undefined, undefined, userId)
  }

  async updateApiKey(id: string, data: Partial<UserApiKey>, userId?: string): Promise<UserApiKey> {
    return this.updateUserEntity<UserApiKey>('user_api_keys', id, data, userId)
  }

  async deleteApiKey(id: string, userId?: string): Promise<void> {
    await this.deleteUserEntity('user_api_keys', id, userId)
  }

  // Configuration data operations (read-only for users)
  async getAIProviders(): Promise<AIProvider[]> {
    return this.readSystemEntities<AIProvider>('ai_providers')
      .then(providers => providers.filter(p => p.is_active))
  }

  async getColorThemes(): Promise<ColorTheme[]> {
    return this.readSystemEntities<ColorTheme>('color_themes')
      .then(themes => themes.filter(t => t.is_active))
  }

  async getDesignFrameworks(): Promise<DesignFramework[]> {
    return this.readSystemEntities<DesignFramework>('design_frameworks')
      .then(frameworks => frameworks.filter(f => f.is_active))
  }

  async getDesignStyles(): Promise<DesignStyle[]> {
    return this.readSystemEntities<DesignStyle>('design_styles')
      .then(styles => styles.filter(s => s.is_active))
  }

  async getDesignModes(): Promise<DesignMode[]> {
    return this.readSystemEntities<DesignMode>('design_modes')
      .then(modes => modes.filter(m => m.is_active))
  }

  async getIndustries(): Promise<Industry[]> {
    return this.readSystemEntities<Industry>('industries')
      .then(industries => industries.filter(i => i.is_active))
  }

  async getPricingPlans(): Promise<PricingPlan[]> {
    return this.readSystemEntities<PricingPlan>('pricing_plans')
      .then(plans => plans.filter(p => p.is_active))
  }

  async getTestimonials(): Promise<Testimonial[]> {
    return this.readSystemEntities<Testimonial>('testimonials')
      .then(testimonials => testimonials.filter(t => t.is_active))
  }

  async getFAQ(): Promise<FAQ[]> {
    return this.readSystemEntities<FAQ>('faq')
      .then(faq => faq.filter(f => f.is_active).sort((a, b) => a.order - b.order))
  }

  async getFeatures(): Promise<Feature[]> {
    return this.readSystemEntities<Feature>('features')
      .then(features => features.filter(f => f.is_active))
  }

  async getDesignTools(): Promise<DesignTool[]> {
    return this.readSystemEntities<DesignTool>('design_tools')
      .then(tools => tools.filter(t => t.is_active))
  }

  async getDevicePresets(): Promise<DevicePreset[]> {
    return this.readSystemEntities<DevicePreset>('device_presets')
      .then(presets => presets.filter(p => p.is_active))
  }

  async getExportOptions(): Promise<ExportOption[]> {
    return this.readSystemEntities<ExportOption>('export_options')
      .then(options => options.filter(o => o.is_active))
  }

  async getQuickPrompts(): Promise<QuickPrompt[]> {
    return this.readSystemEntities<QuickPrompt>('quick_prompts')
      .then(prompts => prompts.filter(p => p.is_active))
  }

  async getShuffleOptions(): Promise<ShuffleOption[]> {
    return this.readSystemEntities<ShuffleOption>('shuffle_options')
      .then(options => options.filter(o => o.is_active))
  }

  async getComponents(): Promise<Component[]> {
    return this.readSystemEntities<Component>('components')
      .then(components => components.filter(c => c.is_active))
  }

  // Gallery operations
  async getGalleryItems(filters?: Record<string, any>): Promise<GalleryDesign[]> {
    return this.readUserEntities<GalleryDesign>('gallery_designs', undefined, filters)
      .then(items => items.filter(item => item.featured || (filters && filters.user_id)))
  }

  async createGalleryItem(userId: string, itemData: Omit<GalleryDesign, keyof UserEntity | 'id'>): Promise<GalleryDesign> {
    return this.createUserEntity<GalleryDesign>('gallery_designs', userId, itemData)
  }

  // Search and filtering
  async searchProjects(query: string, userId?: string): Promise<Project[]> {
    const { data, error } = await this.supabase
      .from('projects')
      .select('*')
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,tags.cs.{${query}}`)
      .eq('user_id', userId || '')
      .order('updated_at', { ascending: false })

    if (error) throw error
    return data as Project[]
  }

  async getFeaturedProjects(limit = 10): Promise<Project[]> {
    const { data, error } = await this.supabase
      .from('projects')
      .select('*')
      .eq('featured', true)
      .eq('status', 'published')
      .order('updated_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data as Project[]
  }

  // Batch operations
  async batchUpdateUserEntities<T extends UserEntity>(
    table: string,
    updates: Array<{ id: string; data: Partial<Omit<T, keyof UserEntity>>; userId?: string }>
  ): Promise<T[]> {
    const results: T[] = []
    
    for (const update of updates) {
      const result = await this.updateUserEntity<T>(table, update.id, update.data, update.userId)
      results.push(result)
    }
    
    return results
  }

  async batchDeleteUserEntities(
    table: string,
    ids: string[],
    userId?: string
  ): Promise<void> {
    for (const id of ids) {
      await this.deleteUserEntity(table, id, userId)
    }
  }
}

// Lazy singleton instance
let dataProviderInstance: ComprehensiveDataProviderV2 | null = null

export const dataProviderV2 = (): ComprehensiveDataProviderV2 => {
  if (!dataProviderInstance) {
    dataProviderInstance = new ComprehensiveDataProviderV2()
  }
  return dataProviderInstance
}

// React hook for data operations
export function useDataProviderV2() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const executeOperation = async <T>(
    operation: () => Promise<T>,
    onSuccess?: (data: T) => void,
    onError?: (error: Error) => void
  ): Promise<T | null> => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await operation()
      onSuccess?.(result)
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      setError(errorMessage)
      onError?.(err as Error)
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    executeOperation,
    dataProvider: dataProviderV2(),
  }
}
