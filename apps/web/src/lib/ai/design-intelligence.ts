import { SupabaseDB } from '@/lib/database/supabase-db'

// Design Intelligence System
export interface UserStyleProfile {
  userId: string
  preferences: {
    colorPalettes: string[]
    typography: string[]
    layoutStyles: string[]
    frameworks: string[]
    industries: string[]
  }
  behavior: {
    frequentlyUsedColors: Array<{ color: string; usage: number }>
    preferredFrameworks: Array<{ framework: string; usage: number }>
    designPatterns: Array<{ pattern: string; frequency: number }>
    generationHistory: Array<{
      prompt: string
      timestamp: Date
      rating?: number
      framework: string
      style: string
    }>
  }
  learning: {
    styleDNA: string // Unique style fingerprint
    recommendations: Array<{
      type: 'color' | 'typography' | 'layout' | 'framework'
      suggestion: string
      confidence: number
      reasoning: string
    }>
    improvements: Array<{
      area: string
      suggestion: string
      impact: 'high' | 'medium' | 'low'
    }>
  }
  createdAt: Date
  updatedAt: Date
}

export interface DesignRecommendation {
  type: 'color_palette' | 'typography' | 'layout' | 'framework' | 'style'
  suggestion: any
  confidence: number
  reasoning: string
  context: {
    userHistory: boolean
    industryBest: boolean
    trendAnalysis: boolean
  }
}

export class DesignIntelligenceEngine {
  private static instance: DesignIntelligenceEngine
  private constructor() {}

  static getInstance(): DesignIntelligenceEngine {
    if (!DesignIntelligenceEngine.instance) {
      DesignIntelligenceEngine.instance = new DesignIntelligenceEngine()
    }
    return DesignIntelligenceEngine.instance
  }

  // Phase 3: Real-time Design Critique
  async analyzeDesignState(state: any): Promise<{
    score: number
    critiques: Array<{
      category: 'accessibility' | 'typography' | 'layout' | 'color'
      impact: 'high' | 'medium' | 'low'
      message: string
      suggestion: string
      elementId?: string
    }>
  }> {
    const critiques: any[] = []
    let score = 100

    if (!state) return { score: 0, critiques: [] }

    // 1. Accessibility Checks
    if (state.theme === 'glass' && state.background?.type === 'image') {
      critiques.push({
        category: 'accessibility',
        impact: 'high',
        message: 'Potential Legibility Issue',
        suggestion: 'The glass effect over an image background may reduce text contrast. Consider increasing the blur or adding a dark overlay.'
      })
      score -= 15
    }

    // 2. Typography Checks
    if (state.headline?.length > 100) {
      critiques.push({
        category: 'typography',
        impact: 'medium',
        message: 'Headline too long',
        suggestion: 'Shorten your headline to under 60 characters for maximum impact and legibility.'
      })
      score -= 10
    }

    // 3. Layout Checks
    if (state.alignment === 'center' && state.ctaSecondary?.label && !state.ctaPrimary?.label) {
      critiques.push({
        category: 'layout',
        impact: 'high',
        message: 'Missing Primary CTA',
        suggestion: 'A centered hero usually performs best with a clear Primary CTA. Add a primary button.'
      })
      score -= 20
    }

    // 4. Color Checks (Midnight & Gold consistency)
    if (state.theme === 'cinematic' && state.background?.value !== 'gold') {
      critiques.push({
        category: 'color',
        impact: 'low',
        message: 'Theme Inconsistency',
        suggestion: 'The Cinematic theme is optimized for Gold aurora backgrounds. Try switching the background value.'
      })
      score -= 5
    }

    return {
      score: Math.max(score, 0),
      critiques
    }
  }

  // Analyze user's design patterns and create Style DNA
  async analyzeUserStyle(userId: string): Promise<UserStyleProfile> {
    try {
      // Get user's project history
      const { data: projects, error: projectsError } = await SupabaseDB.db
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (projectsError) throw projectsError;

      // Get AI generation history
      const { data: generations, error: generationsError } = await SupabaseDB.db
        .from('ai_generations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(100);

      if (generationsError) throw generationsError;

      // Analyze patterns
      const styleProfile = await this.generateStyleProfile(userId, projects || [], generations || [])
      
      // Save or update profile
      await this.saveStyleProfile(styleProfile)
      
      return styleProfile
    } catch (error) {
      console.error('Error analyzing user style:', error)
      throw new Error('Failed to analyze user style')
    }
  }

  private async generateStyleProfile(
    userId: string, 
    projects: any[], 
    generations: any[]
  ): Promise<UserStyleProfile> {
    // Extract color preferences
    const colorUsage = this.extractColorUsage(projects, generations)
    const frequentlyUsedColors = Object.entries(colorUsage)
      .map(([color, usage]) => ({ color, usage }))
      .sort((a, b) => b.usage - a.usage)
      .slice(0, 10)

    // Extract framework preferences
    const frameworkUsage = this.extractFrameworkUsage(projects, generations)
    const preferredFrameworks = Object.entries(frameworkUsage)
      .map(([framework, usage]) => ({ framework, usage }))
      .sort((a, b) => b.usage - a.usage)

    // Extract design patterns
    const designPatterns = this.extractDesignPatterns(projects, generations)

    // Generate Style DNA (unique fingerprint)
    const styleDNA = this.generateStyleDNA(frequentlyUsedColors, preferredFrameworks, designPatterns)

    // Generate recommendations
    const recommendations = await this.generateRecommendations(styleDNA, frequentlyUsedColors, designPatterns)

    // Generate improvement suggestions
    const improvements = await this.generateImprovements(styleDNA, projects, generations)

    return {
      userId,
      preferences: {
        colorPalettes: frequentlyUsedColors.slice(0, 5).map(c => c.color),
        typography: this.extractTypographyPreferences(projects),
        layoutStyles: this.extractLayoutStyles(projects),
        frameworks: preferredFrameworks.slice(0, 3).map(f => f.framework),
        industries: this.extractIndustryPreferences(projects)
      },
      behavior: {
        frequentlyUsedColors,
        preferredFrameworks,
        designPatterns,
        generationHistory: generations.map(g => ({
          prompt: g.prompt,
          timestamp: new Date(g.createdAt),
          rating: g.rating,
          framework: g.model || 'unknown',
          style: this.extractStyleFromPrompt(g.prompt)
        }))
      },
      learning: {
        styleDNA,
        recommendations,
        improvements
      },
      createdAt: new Date(),
      updatedAt: new Date()
    }
  }

  private extractColorUsage(projects: any[], generations: any[]): Record<string, number> {
    const colorMap: Record<string, number> = {}
    
    // Analyze project metadata for colors
    projects.forEach(project => {
      if (project.metadata?.colors) {
        const colors = JSON.parse(project.metadata.colors)
        if (Array.isArray(colors)) {
          colors.forEach((color: string) => {
            colorMap[color] = (colorMap[color] || 0) + 2 // Weight project colors higher
          })
        }
      }
    })

    // Analyze generation prompts for color mentions
    generations.forEach(generation => {
      const colorMentions = this.extractColorsFromPrompt(generation.prompt)
      colorMentions.forEach(color => {
        colorMap[color] = (colorMap[color] || 0) + 1
      })
    })

    return colorMap
  }

  private extractFrameworkUsage(projects: any[], generations: any[]): Record<string, number> {
    const frameworkMap: Record<string, number> = {}
    
    // From projects
    projects.forEach(project => {
      if (project.framework) {
        frameworkMap[project.framework] = (frameworkMap[project.framework] || 0) + 2
      }
    })

    // From generations
    generations.forEach(generation => {
      const framework = this.extractFrameworkFromPrompt(generation.prompt)
      if (framework) {
        frameworkMap[framework] = (frameworkMap[framework] || 0) + 1
      }
    })

    return frameworkMap
  }

  private extractDesignPatterns(projects: any[], generations: any[]): Array<{ pattern: string; frequency: number }> {
    const patterns: Record<string, number> = {}
    
    // Analyze common patterns in prompts and projects
    const allTexts = [
      ...projects.map(p => p.description || ''),
      ...generations.map(g => g.prompt)
    ].join(' ').toLowerCase()

    // Common design patterns
    const patternKeywords = [
      'minimal', 'modern', 'bold', 'elegant', 'clean', 'professional',
      'creative', 'corporate', 'playful', 'luxury', 'tech', 'startup',
      'landing page', 'dashboard', 'portfolio', 'blog', 'ecommerce'
    ]

    patternKeywords.forEach(pattern => {
      const regex = new RegExp(pattern.replace(' ', '\\s+'), 'gi')
      const matches = allTexts.match(regex)
      if (matches) {
        patterns[pattern] = matches.length
      }
    })

    return Object.entries(patterns)
      .map(([pattern, frequency]) => ({ pattern, frequency }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10)
  }

  private generateStyleDNA(
    colors: Array<{ color: string; usage: number }>,
    frameworks: Array<{ framework: string; usage: number }>,
    patterns: Array<{ pattern: string; frequency: number }>
  ): string {
    // Create a unique fingerprint based on user preferences
    const colorHash = colors.slice(0, 3).map(c => c.color.replace('#', '')).join('')
    const frameworkHash = frameworks.slice(0, 2).map(f => f.framework.charAt(0)).join('')
    const patternHash = patterns.slice(0, 2).map(p => p.pattern.charAt(0)).join('')
    
    return `${colorHash}-${frameworkHash}-${patternHash}`.toUpperCase()
  }

  private async generateRecommendations(
    styleDNA: string,
    colors: Array<{ color: string; usage: number }>,
    patterns: Array<{ pattern: string; frequency: number }>
  ): Promise<Array<{ type: 'color' | 'typography' | 'layout' | 'framework'; suggestion: string; confidence: number; reasoning: string }>> {
    const recommendations: Array<{ type: 'color' | 'typography' | 'layout' | 'framework'; suggestion: string; confidence: number; reasoning: string }> = []

    // Color palette recommendations
    if (colors.length > 0) {
      const dominantColor = colors[0].color
      recommendations.push({
        type: 'color',
        suggestion: `Try complementary colors to ${dominantColor} for better contrast`,
        confidence: 0.8,
        reasoning: 'Your designs heavily favor this color - complementary colors improve accessibility'
      })
    }

    // Framework recommendations
    if (patterns.some(p => p.pattern.includes('landing page'))) {
      recommendations.push({
        type: 'framework',
        suggestion: 'Consider using Next.js for landing pages',
        confidence: 0.9,
        reasoning: 'Next.js offers excellent SEO and performance for marketing pages'
      })
    }

    // Style recommendations
    if (patterns.some(p => p.pattern.includes('minimal'))) {
      recommendations.push({
        type: 'typography',
        suggestion: 'Explore minimalist typography like Inter or Poppins',
        confidence: 0.7,
        reasoning: 'Clean typography complements minimal design aesthetics'
      })
    }

    return recommendations
  }

  private async generateImprovements(
    styleDNA: string,
    projects: any[],
    generations: any[]
  ): Promise<Array<{ area: string; suggestion: string; impact: 'high' | 'medium' | 'low' }>> {
    const improvements: Array<{ area: string; suggestion: string; impact: 'high' | 'medium' | 'low' }> = []

    // Check for color variety
    const uniqueColors = new Set()
    projects.forEach(project => {
      if (project.metadata?.colors) {
        const colors = JSON.parse(project.metadata.colors)
        colors.forEach((color: string) => uniqueColors.add(color))
      }
    })

    if (uniqueColors.size < 5) {
      improvements.push({
        area: 'Color Diversity',
        suggestion: 'Expand your color palette for more versatile designs',
        impact: 'medium'
      })
    }

    // Check for framework diversity
    const frameworks = new Set(projects.map(p => p.framework).filter(Boolean))
    if (frameworks.size === 1) {
      improvements.push({
        area: 'Framework Exploration',
        suggestion: 'Try different frameworks to expand your skill set',
        impact: 'high'
      })
    }

    // Check for rating feedback
    const ratedGenerations = generations.filter(g => g.rating !== undefined)
    if (ratedGenerations.length > 0) {
      const avgRating = ratedGenerations.reduce((sum, g) => sum + (g.rating || 0), 0) / ratedGenerations.length
      if (avgRating < 3) {
        improvements.push({
          area: 'Prompt Quality',
          suggestion: 'Add more specific details to your prompts for better results',
          impact: 'high'
        })
      }
    }

    return improvements
  }

  // Get personalized recommendations for a user
  async getPersonalizedRecommendations(userId: string): Promise<DesignRecommendation[]> {
    try {
      const profile = await this.getUserStyleProfile(userId)
      if (!profile) {
        return []
      }

      const recommendations: DesignRecommendation[] = []

      // Analyze recent trends
      const trends = await this.analyzeIndustryTrends(profile.preferences.industries)

      // Generate recommendations based on profile and trends
      profile.learning.recommendations.forEach(rec => {
        recommendations.push({
          type: rec.type as any,
          suggestion: rec.suggestion,
          confidence: rec.confidence,
          reasoning: rec.reasoning,
          context: {
            userHistory: true,
            industryBest: trends.includes(rec.suggestion),
            trendAnalysis: true
          }
        })
      })

      return recommendations.sort((a, b) => b.confidence - a.confidence)
    } catch (error) {
      console.error('Error getting recommendations:', error)
      return []
    }
  }

  // Update user profile based on new interaction
  async updateProfileFromInteraction(
    userId: string,
    interaction: {
      type: 'generation' | 'rating' | 'export' | 'modification'
      data: any
    }
  ): Promise<void> {
    try {
      const profile = await this.getUserStyleProfile(userId)
      if (!profile) return

      // Update behavior based on interaction
      switch (interaction.type) {
        case 'generation':
          profile.behavior.generationHistory.unshift({
            prompt: interaction.data.prompt,
            timestamp: new Date(),
            rating: interaction.data.rating,
            framework: interaction.data.framework,
            style: this.extractStyleFromPrompt(interaction.data.prompt)
          })
          break

        case 'rating':
          // Update generation history rating
          const generation = profile.behavior.generationHistory.find(
            g => g.prompt === interaction.data.prompt
          )
          if (generation) {
            generation.rating = interaction.data.rating
          }
          break
      }

      // Re-analyze and update profile
      const updatedProfile = await this.generateStyleProfile(
        userId,
        await this.getUserProjects(userId),
        profile.behavior.generationHistory.map(g => ({
          prompt: g.prompt,
          createdAt: g.timestamp.toISOString(),
          rating: g.rating,
          model: g.framework
        }))
      )

      await this.saveStyleProfile(updatedProfile)
    } catch (error) {
      console.error('Error updating profile:', error)
    }
  }

  // Helper methods
  private extractColorsFromPrompt(prompt: string): string[] {
    const colorRegex = /#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}|(red|blue|green|yellow|purple|orange|pink|black|white|gray|grey)/gi
    return prompt.match(colorRegex) || []
  }

  private extractFrameworkFromPrompt(prompt: string): string | null {
    const frameworks = ['react', 'vue', 'angular', 'html', 'nextjs', 'nuxt', 'svelte']
    const lowerPrompt = prompt.toLowerCase()
    
    for (const framework of frameworks) {
      if (lowerPrompt.includes(framework)) {
        return framework
      }
    }
    return null
  }

  private extractStyleFromPrompt(prompt: string): string {
    const styles = ['modern', 'minimal', 'bold', 'elegant', 'clean', 'professional']
    const lowerPrompt = prompt.toLowerCase()
    
    for (const style of styles) {
      if (lowerPrompt.includes(style)) {
        return style
      }
    }
    return 'default'
  }

  private extractTypographyPreferences(projects: any[]): string[] {
    // Mock implementation - would analyze actual typography usage
    return ['Inter', 'Poppins', 'Roboto']
  }

  private extractLayoutStyles(projects: any[]): string[] {
    // Mock implementation - would analyze actual layout patterns
    return ['grid', 'flexbox', 'centered', 'sidebar']
  }

  private extractIndustryPreferences(projects: any[]): string[] {
    const industries = new Set<string>()
    projects.forEach(project => {
      if (project.metadata?.industry) {
        industries.add(project.metadata.industry)
      }
    })
    return Array.from(industries)
  }

  private async analyzeIndustryTrends(industries: string[]): Promise<string[]> {
    // Mock implementation - would analyze actual industry trends
    return ['minimal design', 'dark themes', 'gradient accents', 'bold typography']
  }

  private async getUserStyleProfile(userId: string): Promise<UserStyleProfile | null> {
    const { data: user, error } = await SupabaseDB.db
      .from('users')
      .select('styleprofile')
      .eq('id', userId)
      .single();
    
    if (error) return null;
    return user?.styleprofile as unknown as UserStyleProfile || null
  }

  private async getUserProjects(userId: string): Promise<any[]> {
    const { data: projects, error } = await SupabaseDB.db
      .from('projects')
      .select('*')
      .eq('user_id', userId);
    
    if (error) throw error;
    return projects || [];
  }

  private async saveStyleProfile(profile: UserStyleProfile): Promise<void> {
    // Check if user has opted out of Style Learning (stored in brandKit or customSkills for now)
    const { data: user, error: userError } = await SupabaseDB.db
      .from('users')
      .select('brandkit')
      .eq('id', profile.userId)
      .single();

    if (userError) throw userError;

    const brandKit = user?.brandkit as any
    if (brandKit?.optOutStyleLearning) {
      return
    }

    const { error: updateError } = await SupabaseDB.db
      .from('users')
      .update({
        styleprofile: profile as any
      })
      .eq('id', profile.userId);
    
    if (updateError) throw updateError;
  }
}

// Export singleton instance
export const designIntelligence = DesignIntelligenceEngine.getInstance()
