/**
 * Style DNA Profiling System for DesignOS AI Generation Engine
 * 
 * AI learns user preferences from their generation history and adapts system prompts
 * to favor their preferred styles, industries, color schemes over time
 */

export interface StyleDNAProfile {
  user_id: string
  preferences: {
    colors: ColorPreference[]
    frameworks: FrameworkPreference[]
    styles: StylePreference[]
    industries: IndustryPreference[]
    complexity: ComplexityPreference
    animation: AnimationPreference
    layout: LayoutPreference
    typography: TypographyPreference
  }
  avoidPatterns: string[]
  feedbackHistory: FeedbackPattern[]
  generatedCount: number
  lastUpdated: Date
  confidence: number
}

export interface ColorPreference {
  color: string
  frequency: number
  contexts: string[]
  sentiment: 'positive' | 'neutral' | 'negative'
}

export interface FrameworkPreference {
  framework: string
  frequency: number
  success: number
  avgQuality: number
}

export interface StylePreference {
  style: string
  frequency: number
  avgRating: number
  contexts: string[]
}

export interface IndustryPreference {
  industry: string
  frequency: number
  success: number
  avgQuality: number
}

export interface ComplexityPreference {
  minimal: number
  balanced: number
  detailed: number
  preferred: 'minimal' | 'balanced' | 'detailed'
}

export interface AnimationPreference {
  none: number
  subtle: number
  dynamic: number
  preferred: 'none' | 'subtle' | 'dynamic'
}

export interface LayoutPreference {
  grid: number
  flexbox: number
  hybrid: number
  preferred: 'grid' | 'flexbox' | 'hybrid'
}

export interface TypographyPreference {
  sans: number
  serif: number
  display: number
  preferred: 'sans' | 'serif' | 'display'
}

export interface FeedbackPattern {
  type: 'positive' | 'negative'
  category: string
  keywords: string[]
  context: string
  timestamp: Date
}

export interface GenerationData {
  id: string
  prompt: string
  framework: string
  style: string
  industry?: string
  accessibilityLevel: string
  quality?: number
  userFeedback?: string
  timestamp: Date
  success: boolean
  content: string
}

/**
 * Style DNA Analyzer Class
 */
export class StyleDNAAnalyzer {
  private readonly MIN_GENERATIONS = 5
  private readonly CONFIDENCE_THRESHOLD = 0.7

  /**
   * Analyze user's generation history to build Style DNA profile
   */
  async analyzeUserHistory(user_id: string, generations: GenerationData[]): Promise<StyleDNAProfile> {
    if (generations.length < this.MIN_GENERATIONS) {
      return this.createDefaultProfile(user_id)
    }

    const preferences = await this.extractPreferences(generations)
    const avoidPatterns = await this.extractAvoidPatterns(generations)
    const feedbackHistory = await this.analyzeFeedback(generations)

    const confidence = this.calculateConfidence(generations.length, preferences)

    return {
      user_id,
      preferences,
      avoidPatterns,
      feedbackHistory,
      generatedCount: generations.length,
      lastUpdated: new Date(),
      confidence
    }
  }

  /**
   * Update existing profile with new generation data
   */
  async updateProfile(
    profile: StyleDNAProfile,
    newGeneration: GenerationData
  ): Promise<StyleDNAProfile> {
    // Update color preferences
    await this.updateColorPreferences(profile.preferences.colors, newGeneration)
    
    // Update framework preferences
    await this.updateFrameworkPreferences(profile.preferences.frameworks, newGeneration)
    
    // Update style preferences
    await this.updateStylePreferences(profile.preferences.styles, newGeneration)
    
    // Update industry preferences
    if (newGeneration.industry) {
      await this.updateIndustryPreferences(profile.preferences.industries, newGeneration)
    }
    
    // Update complexity preference
    await this.updateComplexityPreference(profile.preferences.complexity, newGeneration)
    
    // Update animation preference
    await this.updateAnimationPreference(profile.preferences.animation, newGeneration)
    
    // Update layout preference
    await this.updateLayoutPreference(profile.preferences.layout, newGeneration)
    
    // Update typography preference
    await this.updateTypographyPreference(profile.preferences.typography, newGeneration)
    
    // Update avoid patterns
    await this.updateAvoidPatterns(profile.avoidPatterns, newGeneration)
    
    // Update feedback history
    if (newGeneration.userFeedback) {
      await this.updateFeedbackHistory(profile.feedbackHistory, newGeneration)
    }
    
    // Update metadata
    profile.generatedCount += 1
    profile.lastUpdated = new Date()
    profile.confidence = this.calculateConfidence(profile.generatedCount, profile.preferences)

    return profile
  }

  /**
   * Generate personalized system prompt based on Style DNA
   */
  generatePersonalizedPrompt(profile: StyleDNAProfile, basePrompt: string): string {
    if (profile.confidence < this.CONFIDENCE_THRESHOLD) {
      return basePrompt
    }

    let personalization = '\n\nUSER PREFERENCE PERSONALIZATION:\n\n'

    // Add color preferences
    if (profile.preferences.colors.length > 0) {
      const topColors = profile.preferences.colors
        .filter(c => c.sentiment === 'positive')
        .sort((a, b) => b.frequency - a.frequency)
        .slice(0, 3)
      
      if (topColors.length > 0) {
        personalization += `PREFERRED COLORS: ${topColors.map(c => c.color).join(', ')}\n`
      }
    }

    // Add framework preferences
    if (profile.preferences.frameworks.length > 0) {
      const topFramework = profile.preferences.frameworks
        .sort((a, b) => b.success - a.success)[0]
      
      if (topFramework && topFramework.success > 0.7) {
        personalization += `PREFERRED FRAMEWORK: ${topFramework.framework}\n`
      }
    }

    // Add style preferences
    if (profile.preferences.styles.length > 0) {
      const topStyles = profile.preferences.styles
        .filter(s => s.avgRating > 0.7)
        .sort((a, b) => b.avgRating - a.avgRating)
        .slice(0, 2)
      
      if (topStyles.length > 0) {
        personalization += `PREFERRED STYLES: ${topStyles.map(s => s.style).join(', ')}\n`
      }
    }

    // Add complexity preference
    if (profile.preferences.complexity.preferred) {
      personalization += `COMPLEXITY LEVEL: ${profile.preferences.complexity.preferred}\n`
    }

    // Add animation preference
    if (profile.preferences.animation.preferred) {
      personalization += `ANIMATION LEVEL: ${profile.preferences.animation.preferred}\n`
    }

    // Add avoid patterns
    if (profile.avoidPatterns.length > 0) {
      personalization += `AVOID: ${profile.avoidPatterns.join(', ')}\n`
    }

    // Add industry preferences if available
    if (profile.preferences.industries.length > 0) {
      const topIndustry = profile.preferences.industries
        .sort((a, b) => b.success - a.success)[0]
      
      if (topIndustry && topIndustry.success > 0.7) {
        personalization += `FAVORITE INDUSTRY CONTEXT: ${topIndustry.industry}\n`
      }
    }

    return basePrompt + personalization
  }

  /**
   * Extract preferences from generation history
   */
  private async extractPreferences(generations: GenerationData[]) {
    const colors = await this.extractColorPreferences(generations)
    const frameworks = await this.extractFrameworkPreferences(generations)
    const styles = await this.extractStylePreferences(generations)
    const industries = await this.extractIndustryPreferences(generations)
    const complexity = await this.extractComplexityPreference(generations)
    const animation = await this.extractAnimationPreference(generations)
    const layout = await this.extractLayoutPreference(generations)
    const typography = await this.extractTypographyPreference(generations)

    return {
      colors,
      frameworks,
      styles,
      industries,
      complexity,
      animation,
      layout,
      typography
    }
  }

  /**
   * Extract color preferences from generation content
   */
  private async extractColorPreferences(generations: GenerationData[]): Promise<ColorPreference[]> {
    const colorMap = new Map<string, ColorPreference>()

    for (const gen of generations) {
      const colors = this.extractColorsFromContent(gen.content)
      
      for (const color of colors) {
        if (!colorMap.has(color)) {
          colorMap.set(color, {
            color,
            frequency: 0,
            contexts: [],
            sentiment: 'neutral'
          })
        }
        
        const pref = colorMap.get(color)!
        pref.frequency += 1
        pref.contexts.push(gen.style)
        
        // Analyze sentiment based on user feedback and quality
        if (gen.userFeedback && this.isPositiveFeedback(gen.userFeedback)) {
          pref.sentiment = 'positive'
        } else if (gen.quality && gen.quality > 80) {
          pref.sentiment = 'positive'
        }
      }
    }

    return Array.from(colorMap.values())
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10) // Top 10 colors
  }

  /**
   * Extract framework preferences
   */
  private async extractFrameworkPreferences(generations: GenerationData[]): Promise<FrameworkPreference[]> {
    const frameworkMap = new Map<string, FrameworkPreference>()

    for (const gen of generations) {
      if (!frameworkMap.has(gen.framework)) {
        frameworkMap.set(gen.framework, {
          framework: gen.framework,
          frequency: 0,
          success: 0,
          avgQuality: 0
        })
      }
      
      const pref = frameworkMap.get(gen.framework)!
      pref.frequency += 1
      
      if (gen.success) {
        pref.success += 1
      }
      
      if (gen.quality) {
        pref.avgQuality = (pref.avgQuality * (pref.frequency - 1) + gen.quality) / pref.frequency
      }
    }

    return Array.from(frameworkMap.values())
      .map(pref => ({
        ...pref,
        success: pref.frequency > 0 ? pref.success / pref.frequency : 0
      }))
  }

  /**
   * Extract style preferences
   */
  private async extractStylePreferences(generations: GenerationData[]): Promise<StylePreference[]> {
    const styleMap = new Map<string, StylePreference>()

    for (const gen of generations) {
      if (!styleMap.has(gen.style)) {
        styleMap.set(gen.style, {
          style: gen.style,
          frequency: 0,
          avgRating: 0,
          contexts: []
        })
      }
      
      const pref = styleMap.get(gen.style)!
      pref.frequency += 1
      pref.contexts.push(gen.industry || 'general')
      
      if (gen.quality) {
        pref.avgRating = (pref.avgRating * (pref.frequency - 1) + gen.quality) / pref.frequency
      }
    }

    return Array.from(styleMap.values())
      .sort((a, b) => b.avgRating - a.avgRating)
  }

  /**
   * Extract industry preferences
   */
  private async extractIndustryPreferences(generations: GenerationData[]): Promise<IndustryPreference[]> {
    const industryMap = new Map<string, IndustryPreference>()

    for (const gen of generations) {
      if (!gen.industry) continue
      
      if (!industryMap.has(gen.industry)) {
        industryMap.set(gen.industry, {
          industry: gen.industry,
          frequency: 0,
          success: 0,
          avgQuality: 0
        })
      }
      
      const pref = industryMap.get(gen.industry)!
      pref.frequency += 1
      
      if (gen.success) {
        pref.success += 1
      }
      
      if (gen.quality) {
        pref.avgQuality = (pref.avgQuality * (pref.frequency - 1) + gen.quality) / pref.frequency
      }
    }

    return Array.from(industryMap.values())
      .map(pref => ({
        ...pref,
        success: pref.frequency > 0 ? pref.success / pref.frequency : 0
      }))
  }

  /**
   * Extract complexity preference
   */
  private async extractComplexityPreference(generations: GenerationData[]): Promise<ComplexityPreference> {
    const complexity = { minimal: 0, balanced: 0, detailed: 0 }

    for (const gen of generations) {
      const level = this.analyzeComplexity(gen.content)
      complexity[level] += 1
    }

    const total = complexity.minimal + complexity.balanced + complexity.detailed
    const preferred = total > 0 
      ? (complexity.minimal > complexity.balanced && complexity.minimal > complexity.detailed ? 'minimal' :
         complexity.balanced > complexity.detailed ? 'balanced' : 'detailed')
      : 'balanced'

    return { ...complexity, preferred }
  }

  /**
   * Extract animation preference
   */
  private async extractAnimationPreference(generations: GenerationData[]): Promise<AnimationPreference> {
    const animation = { none: 0, subtle: 0, dynamic: 0 }

    for (const gen of generations) {
      const level = this.animateAnimationLevel(gen.content)
      animation[level] += 1
    }

    const total = animation.none + animation.subtle + animation.dynamic
    const preferred = total > 0
      ? (animation.none > animation.subtle && animation.none > animation.dynamic ? 'none' :
         animation.subtle > animation.dynamic ? 'subtle' : 'dynamic')
      : 'subtle'

    return { ...animation, preferred }
  }

  /**
   * Extract layout preference
   */
  private async extractLayoutPreference(generations: GenerationData[]): Promise<LayoutPreference> {
    const layout = { grid: 0, flexbox: 0, hybrid: 0 }

    for (const gen of generations) {
      const type = this.analyzeLayoutType(gen.content)
      layout[type] += 1
    }

    const total = layout.grid + layout.flexbox + layout.hybrid
    const preferred = total > 0
      ? (layout.grid > layout.flexbox && layout.grid > layout.hybrid ? 'grid' :
         layout.flexbox > layout.hybrid ? 'flexbox' : 'hybrid')
      : 'grid'

    return { ...layout, preferred }
  }

  /**
   * Extract typography preference
   */
  private async extractTypographyPreference(generations: GenerationData[]): Promise<TypographyPreference> {
    const typography = { sans: 0, serif: 0, display: 0 }

    for (const gen of generations) {
      const type = this.analyzeTypographyType(gen.content)
      typography[type] += 1
    }

    const total = typography.sans + typography.serif + typography.display
    const preferred = total > 0
      ? (typography.sans > typography.serif && typography.sans > typography.display ? 'sans' :
         typography.serif > typography.display ? 'serif' : 'display')
      : 'sans'

    return { ...typography, preferred }
  }

  /**
   * Extract patterns to avoid
   */
  private async extractAvoidPatterns(generations: GenerationData[]): Promise<string[]> {
    const avoidPatterns = new Set<string>()

    for (const gen of generations) {
      // Analyze negative feedback
      if (gen.userFeedback && this.isNegativeFeedback(gen.userFeedback)) {
        const patterns = this.extractPatternsFromFeedback(gen.userFeedback)
        patterns.forEach(pattern => avoidPatterns.add(pattern))
      }
      
      // Analyze low quality generations
      if (gen.quality && gen.quality < 60) {
        const patterns = this.extractPatternsFromContent(gen.content)
        patterns.forEach(pattern => avoidPatterns.add(pattern))
      }
    }

    return Array.from(avoidPatterns)
  }

  /**
   * Analyze feedback patterns
   */
  private async analyzeFeedback(generations: GenerationData[]): Promise<FeedbackPattern[]> {
    const patterns: FeedbackPattern[] = []

    for (const gen of generations) {
      if (!gen.userFeedback) continue

      const type = this.isPositiveFeedback(gen.userFeedback) ? 'positive' : 'negative'
      const keywords = this.extractKeywords(gen.userFeedback)
      
      patterns.push({
        type,
        category: this.categorizeFeedback(gen.userFeedback),
        keywords,
        context: gen.style,
        timestamp: gen.timestamp
      })
    }

    return patterns
  }

  /**
   * Helper methods for content analysis
   */
  private extractColorsFromContent(content: string): string[] {
    const colors: string[] = []
    
    // Common color names and hex codes
    const colorPatterns = [
      /#[0-9a-fA-F]{6}/g,
      /#[0-9a-fA-F]{3}/g,
      /\b(black|white|gray|red|blue|green|yellow|orange|purple|pink|brown|gold|silver)\b/gi,
      /\b(rgb\([^)]+\)|rgba\([^)]+)\b/g
    ]

    for (const pattern of colorPatterns) {
      const matches = content.match(pattern)
      if (matches) {
        colors.push(...matches)
      }
    }

    return colors
  }

  private analyzeComplexity(content: string): 'minimal' | 'balanced' | 'detailed' {
    const elementCount = (content.match(/<(div|section|article|header|footer|nav)/g) || []).length
    const cssComplexity = (content.match(/[^{]{[^}]+}/g) || []).length
    
    if (elementCount < 10 && cssComplexity < 20) return 'minimal'
    if (elementCount < 25 && cssComplexity < 50) return 'balanced'
    return 'detailed'
  }

  private animateAnimationLevel(content: string): 'none' | 'subtle' | 'dynamic' {
    const animations = (content.match(/animation|transition|transform|@keyframes/gi) || []).length
    
    if (animations === 0) return 'none'
    if (animations < 5) return 'subtle'
    return 'dynamic'
  }

  private analyzeLayoutType(content: string): 'grid' | 'flexbox' | 'hybrid' {
    const hasGrid = content.includes('display: grid') || content.includes('display:grid')
    const hasFlexbox = content.includes('display: flex') || content.includes('display:flex')
    
    if (hasGrid && hasFlexbox) return 'hybrid'
    return hasGrid ? 'grid' : 'flexbox'
  }

  private analyzeTypographyType(content: string): 'sans' | 'serif' | 'display' {
    const hasSerif = /font-family.*serif/i.test(content)
    const hasDisplay = /font-family.*(display|black|bold|extra)/i.test(content)
    
    if (hasDisplay) return 'display'
    return hasSerif ? 'serif' : 'sans'
  }

  private isPositiveFeedback(feedback: string): boolean {
    const positiveWords = ['good', 'great', 'excellent', 'love', 'perfect', 'amazing', 'awesome']
    return positiveWords.some(word => feedback.toLowerCase().includes(word))
  }

  private isNegativeFeedback(feedback: string): boolean {
    const negativeWords = ['bad', 'terrible', 'hate', 'wrong', 'fix', 'change', 'remove', 'issue']
    return negativeWords.some(word => feedback.toLowerCase().includes(word))
  }

  private extractPatternsFromFeedback(feedback: string): string[] {
    const patterns: string[] = []
    
    // Extract common negative patterns
    if (feedback.includes('too much')) patterns.push('excessive elements')
    if (feedback.includes('too little')) patterns.push('insufficient content')
    if (feedback.includes('dark')) patterns.push('dark themes')
    if (feedback.includes('bright')) patterns.push('bright colors')
    
    return patterns
  }

  private extractPatternsFromContent(content: string): string[] {
    const patterns: string[] = []
    
    // Extract potential issues from content
    if (content.includes('!important')) patterns.push('overuse of !important')
    if ((content.match(/<div/g) || []).length > 50) patterns.push('excessive div usage')
    if ((content.match(/position:/g) || []).length > 10) patterns.push('overuse of positioning')
    
    return patterns
  }

  private extractKeywords(feedback: string): string[] {
    return feedback
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3)
  }

  private categorizeFeedback(feedback: string): string {
    if (feedback.includes('color')) return 'color'
    if (feedback.includes('layout')) return 'layout'
    if (feedback.includes('font') || feedback.includes('text')) return 'typography'
    if (feedback.includes('animation')) return 'animation'
    if (feedback.includes('responsive') || feedback.includes('mobile')) return 'responsive'
    return 'general'
  }

  private calculateConfidence(generationCount: number, preferences: any): number {
    const baseConfidence = Math.min(generationCount / 20, 1) // Max confidence at 20 generations
    
    // Adjust based on preference strength
    const strongPreferences = Object.values(preferences).filter((pref: any) => {
      if (Array.isArray(pref)) {
        return pref.some((item: any) => item.frequency > 3 || (item.avgRating && item.avgRating > 0.8))
      }
      return false
    }).length

    const preferenceFactor = Math.min(strongPreferences / 5, 1) // Max factor based on 5 strong preferences
    
    return Math.round((baseConfidence * 0.6 + preferenceFactor * 0.4) * 100) / 100
  }

  private createDefaultProfile(user_id: string): StyleDNAProfile {
    return {
      user_id,
      preferences: {
        colors: [],
        frameworks: [],
        styles: [],
        industries: [],
        complexity: { minimal: 0, balanced: 1, detailed: 0, preferred: 'balanced' },
        animation: { none: 0, subtle: 1, dynamic: 0, preferred: 'subtle' },
        layout: { grid: 1, flexbox: 0, hybrid: 0, preferred: 'grid' },
        typography: { sans: 1, serif: 0, display: 0, preferred: 'sans' }
      },
      avoidPatterns: [],
      feedbackHistory: [],
      generatedCount: 0,
      lastUpdated: new Date(),
      confidence: 0
    }
  }

  // Update methods for incremental learning
  private async updateColorPreferences(colors: ColorPreference[], generation: GenerationData) {
    const newColors = this.extractColorsFromContent(generation.content)
    
    for (const color of newColors) {
      const existing = colors.find(c => c.color === color)
      if (existing) {
        existing.frequency += 1
        existing.contexts.push(generation.style)
      } else {
        colors.push({
          color,
          frequency: 1,
          contexts: [generation.style],
          sentiment: 'neutral'
        })
      }
    }
  }

  private async updateFrameworkPreferences(frameworks: FrameworkPreference[], generation: GenerationData) {
    const existing = frameworks.find(f => f.framework === generation.framework)
    if (existing) {
      existing.frequency += 1
      if (generation.success) existing.success += 1
      if (generation.quality) {
        existing.avgQuality = (existing.avgQuality * (existing.frequency - 1) + generation.quality) / existing.frequency
      }
    } else {
      frameworks.push({
        framework: generation.framework,
        frequency: 1,
        success: generation.success ? 1 : 0,
        avgQuality: generation.quality || 0
      })
    }
  }

  private async updateStylePreferences(styles: StylePreference[], generation: GenerationData) {
    const existing = styles.find(s => s.style === generation.style)
    if (existing) {
      existing.frequency += 1
      existing.contexts.push(generation.industry || 'general')
      if (generation.quality) {
        existing.avgRating = (existing.avgRating * (existing.frequency - 1) + generation.quality) / existing.frequency
      }
    } else {
      styles.push({
        style: generation.style,
        frequency: 1,
        avgRating: generation.quality || 0,
        contexts: [generation.industry || 'general']
      })
    }
  }

  private async updateIndustryPreferences(industries: IndustryPreference[], generation: GenerationData) {
    if (!generation.industry) return
    
    const existing = industries.find(i => i.industry === generation.industry!)
    if (existing) {
      existing.frequency += 1
      if (generation.success) existing.success += 1
      if (generation.quality) {
        existing.avgQuality = (existing.avgQuality * (existing.frequency - 1) + generation.quality) / existing.frequency
      }
    } else {
      industries.push({
        industry: generation.industry!,
        frequency: 1,
        success: generation.success ? 1 : 0,
        avgQuality: generation.quality || 0
      })
    }
  }

  private async updateComplexityPreference(complexity: ComplexityPreference, generation: GenerationData) {
    const level = this.analyzeComplexity(generation.content)
    complexity[level] += 1
    
    const total = complexity.minimal + complexity.balanced + complexity.detailed
    complexity.preferred = total > 0 
      ? (complexity.minimal > complexity.balanced && complexity.minimal > complexity.detailed ? 'minimal' :
         complexity.balanced > complexity.detailed ? 'balanced' : 'detailed')
      : 'balanced'
  }

  private async updateAnimationPreference(animation: AnimationPreference, generation: GenerationData) {
    const level = this.animateAnimationLevel(generation.content)
    animation[level] += 1
    
    const total = animation.none + animation.subtle + animation.dynamic
    animation.preferred = total > 0
      ? (animation.none > animation.subtle && animation.none > animation.dynamic ? 'none' :
         animation.subtle > animation.dynamic ? 'subtle' : 'dynamic')
      : 'subtle'
  }

  private async updateLayoutPreference(layout: LayoutPreference, generation: GenerationData) {
    const type = this.analyzeLayoutType(generation.content)
    layout[type] += 1
    
    const total = layout.grid + layout.flexbox + layout.hybrid
    layout.preferred = total > 0
      ? (layout.grid > layout.flexbox && layout.grid > layout.hybrid ? 'grid' :
         layout.flexbox > layout.hybrid ? 'flexbox' : 'hybrid')
      : 'grid'
  }

  private async updateTypographyPreference(typography: TypographyPreference, generation: GenerationData) {
    const type = this.analyzeTypographyType(generation.content)
    typography[type] += 1
    
    const total = typography.sans + typography.serif + typography.display
    typography.preferred = total > 0
      ? (typography.sans > typography.serif && typography.sans > typography.display ? 'sans' :
         typography.serif > typography.display ? 'serif' : 'display')
      : 'sans'
  }

  private async updateAvoidPatterns(avoidPatterns: string[], generation: GenerationData) {
    if (generation.userFeedback && this.isNegativeFeedback(generation.userFeedback)) {
      const patterns = this.extractPatternsFromFeedback(generation.userFeedback)
      patterns.forEach(pattern => {
        if (!avoidPatterns.includes(pattern)) {
          avoidPatterns.push(pattern)
        }
      })
    }
  }

  private async updateFeedbackHistory(feedbackHistory: FeedbackPattern[], generation: GenerationData) {
    if (!generation.userFeedback) return

    const type = this.isPositiveFeedback(generation.userFeedback) ? 'positive' : 'negative'
    const keywords = this.extractKeywords(generation.userFeedback)
    
    feedbackHistory.push({
      type,
      category: this.categorizeFeedback(generation.userFeedback),
      keywords,
      context: generation.style,
      timestamp: generation.timestamp
    })
  }
}

/**
 * Style DNA Manager Class
 */
export class StyleDNAManager {
  private analyzer: StyleDNAAnalyzer

  constructor() {
    this.analyzer = new StyleDNAAnalyzer()
  }

  /**
   * Get or create user's Style DNA profile
   */
  async getUserProfile(user_id: string, generations: GenerationData[]): Promise<StyleDNAProfile> {
    // In a real implementation, this would check database first
    return await this.analyzer.analyzeUserHistory(user_id, generations)
  }

  /**
   * Update user profile with new generation
   */
  async updateProfile(profile: StyleDNAProfile, generation: GenerationData): Promise<StyleDNAProfile> {
    return await this.analyzer.updateProfile(profile, generation)
  }

  /**
   * Generate personalized system prompt
   */
  async personalizePrompt(profile: StyleDNAProfile, basePrompt: string): Promise<string> {
    return this.analyzer.generatePersonalizedPrompt(profile, basePrompt)
  }

  /**
   * Get style recommendations based on profile
   */
  async getRecommendations(profile: StyleDNAProfile): Promise<{
    colors: string[]
    styles: string[]
    frameworks: string[]
    industries: string[]
  }> {
    const recommendations = {
      colors: profile.preferences.colors
        .filter(c => c.sentiment === 'positive')
        .sort((a, b) => b.frequency - a.frequency)
        .slice(0, 3)
        .map(c => c.color),
      
      styles: profile.preferences.styles
        .filter(s => s.avgRating > 0.7)
        .sort((a, b) => b.avgRating - a.avgRating)
        .slice(0, 2)
        .map(s => s.style),
      
      frameworks: profile.preferences.frameworks
        .filter(f => f.success > 0.7)
        .sort((a, b) => b.success - a.success)
        .slice(0, 2)
        .map(f => f.framework),
      
      industries: profile.preferences.industries
        .filter(i => i.success > 0.7)
        .sort((a, b) => b.success - a.success)
        .slice(0, 2)
        .map(i => i.industry)
    }

    return recommendations
  }
}

export default {
  StyleDNAAnalyzer,
  StyleDNAManager
}
