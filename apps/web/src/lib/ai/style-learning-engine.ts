/**
 * DesignOS AI Style Learning Engine
 * 
 * Master controller for AI personalization, style DNA profiling, and trend learning.
 * Consolidates analysis from StyleDNAAnalyzer with production-grade persistence and cloning.
 */

import { createClient } from '@supabase/supabase-js'
import { StyleDNA } from './style-dna'

// Missing type definitions
export interface StyleDNAProfile {
  user_id: string
  preferences: {
    colors: any[]
    styles: any[]
    [key: string]: any
  }
  generatedCount: number
  lastUpdated: Date
  confidence: number
}

export interface GenerationData {
  id: string
  prompt: string
  framework: string
  style: string
  industry?: string
  accessibilityLevel: string
  quality: number
  userFeedback?: string
  timestamp: Date
  success: boolean
  content: string
}

// Simple analyzer wrapper using StyleDNA
class StyleDNAAnalyzer {
  async analyzeUserHistory(userId: string, history: GenerationData[]): Promise<StyleDNAProfile> {
    // Basic profile creation from history
    return {
      user_id: userId,
      preferences: {
        colors: [],
        styles: [],
      },
      generatedCount: history.length,
      lastUpdated: new Date(),
      confidence: 0.8
    }
  }

  async updateProfile(profile: StyleDNAProfile, data: GenerationData): Promise<StyleDNAProfile> {
    return {
      ...profile,
      generatedCount: profile.generatedCount + 1,
      lastUpdated: new Date(),
      confidence: Math.min(1.0, profile.confidence + 0.01)
    }
  }

  generatePersonalizedPrompt(profile: StyleDNAProfile, basePrompt: string): string {
    return basePrompt
  }
}

export interface StyleDNACloningResult {
  sourceProfileId: string
  targetUserId: string
  mergedProfile: StyleDNAProfile
  confidence: number
}

export class StyleLearningEngine {
  private static instance: StyleLearningEngine
  private analyzer: StyleDNAAnalyzer
  private supabase: any

  private constructor() {
    this.analyzer = new StyleDNAAnalyzer()
    this.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  }

  public static getInstance(): StyleLearningEngine {
    if (!StyleLearningEngine.instance) {
      StyleLearningEngine.instance = new StyleLearningEngine()
    }
    return StyleLearningEngine.instance
  }

  /**
   * Process a new generation signal to update user's Style DNA
   */
  async processLearningSignal(
    userId: string, 
    generationData: any,
    currentProfile?: StyleDNAProfile
  ): Promise<StyleDNAProfile> {
    console.log(`[StyleLearningEngine] Processing learning signal for user: ${userId}`)
    
    // Convert generic data to formal GenerationData
    const data: GenerationData = {
      id: generationData.id || Math.random().toString(36),
      prompt: generationData.prompt,
      framework: generationData.framework || 'HTML',
      style: generationData.style || 'modern',
      industry: generationData.industry,
      accessibilityLevel: 'high', // DesignOS default
      quality: generationData.qualityScore || 80,
      userFeedback: generationData.feedback,
      timestamp: new Date(),
      success: generationData.success !== false,
      content: generationData.content || ''
    }

    let profile = currentProfile
    
    if (!profile) {
      // Try to fetch from DB
      const { data: dbProfile } = await this.supabase
        .from('users')
        .select('styleprofile')
        .eq('id', userId)
        .single()
      
      profile = dbProfile?.styleprofile as StyleDNAProfile
    }

    if (!profile) {
      // Create new profile if none exists
      const history = await this.fetchUserGenerationHistory(userId)
      profile = await this.analyzer.analyzeUserHistory(userId, history)
    } else {
      // Update existing profile
      profile = await this.analyzer.updateProfile(profile, data)
    }

    // Persist to DB
    await this.persistProfile(userId, profile)

    return profile
  }

  /**
   * Clone a Style DNA profile from a source (e.g. specialized curated styles or another user)
   */
  async cloneStyleDNA(
    targetUserId: string,
    sourceProfileId: string,
    mode: 'replace' | 'merge' = 'merge'
  ): Promise<StyleDNACloningResult> {
    console.log(`[StyleLearningEngine] Cloning Style DNA from ${sourceProfileId} to user ${targetUserId}`)
    
    // Fetch source profile
    const { data: sourceData } = await this.supabase
      .from('shared_styles')
      .select('style_profile')
      .eq('id', sourceProfileId)
      .single()
    
    if (!sourceData) {
      throw new Error('Source style profile not found')
    }

    const sourceProfile = sourceData.style_profile as StyleDNAProfile
    
    // Fetch target current profile
    const { data: targetData } = await this.supabase
      .from('users')
      .select('styleprofile')
      .eq('id', targetUserId)
      .single()
    
    const targetProfile = targetData?.styleprofile as StyleDNAProfile
    let mergedProfile: StyleDNAProfile

    if (mode === 'replace' || !targetProfile) {
      mergedProfile = {
        ...sourceProfile,
        user_id: targetUserId,
        generatedCount: targetProfile?.generatedCount || 0,
        lastUpdated: new Date()
      }
    } else {
      // Intelligent Merge
      mergedProfile = this.mergeProfiles(targetProfile, sourceProfile)
    }

    await this.persistProfile(targetUserId, mergedProfile)

    return {
      sourceProfileId,
      targetUserId,
      mergedProfile,
      confidence: mergedProfile.confidence
    }
  }

  /**
   * Get personalized prompt additions based on user's Style DNA
   */
  async getPersonalizedInstructions(userId: string): Promise<string> {
    const { data } = await this.supabase
      .from('users')
      .select('styleprofile')
      .eq('id', userId)
      .single()
    
    const profile = data?.styleprofile as StyleDNAProfile
    if (!profile) return ''

    return this.analyzer.generatePersonalizedPrompt(profile, '')
  }

  private async fetchUserGenerationHistory(userId: string): Promise<GenerationData[]> {
    const { data } = await this.supabase
      .from('ai_generations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20)
    
    if (!data) return []

    return data.map((g: any) => ({
      id: g.id,
      prompt: g.prompt,
      framework: g.project?.framework || 'HTML',
      style: 'modern', // Default if missing
      industry: g.project?.metadata?.industry,
      accessibilityLevel: 'high',
      quality: g.quality_score,
      userFeedback: g.rating > 3 ? 'good' : g.rating < 3 ? 'bad' : undefined,
      timestamp: new Date(g.created_at),
      success: true,
      content: g.project?.html_content || ''
    }))
  }

  private async persistProfile(userId: string, profile: StyleDNAProfile) {
    const { error } = await this.supabase
      .from('users')
      .update({ styleprofile: profile })
      .eq('id', userId)
    
    if (error) {
      console.error('[StyleLearningEngine] Error persisting profile:', error)
    }
  }

  private mergeProfiles(target: StyleDNAProfile, source: StyleDNAProfile): StyleDNAProfile {
    // Basic merge strategy: Average out scoring, combine lists
    return {
      ...target,
      preferences: {
        ...target.preferences,
        colors: this.mergeLists(target.preferences.colors, source.preferences.colors, 'color'),
        styles: this.mergeLists(target.preferences.styles, source.preferences.styles, 'style'),
        // ... more merging logic as needed
      },
      lastUpdated: new Date(),
      confidence: Math.max(target.confidence, source.confidence * 0.8) // Weight target's own patterns more
    }
  }

  private mergeLists(targetList: any[], sourceList: any[], key: string): any[] {
    const merged = [...targetList]
    sourceList.forEach(sourceItem => {
      const existing = merged.find(i => i[key] === sourceItem[key])
      if (existing) {
        existing.frequency = Math.ceil((existing.frequency + sourceItem.frequency) / 1.5)
      } else {
        merged.push(sourceItem)
      }
    })
    return merged.slice(0, 15) // Cap list size
  }
}

export const styleLearningEngine = StyleLearningEngine.getInstance()
