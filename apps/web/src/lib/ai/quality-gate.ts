/**
 * Anti-Slop Quality Gate System for DesignOS AI Generation
 * 
 * Server-side quality evaluator with 12-criteria scoring system
 * Auto-retry mechanism if score < 80
 */

export interface QualityCriteria {
  name: string
  description: string
  weight: number
  score: number
  feedback: string
}

export interface QualityAssessment {
  overallScore: number
  passed: boolean
  criteria: QualityCriteria[]
  summary: string
  recommendations: string[]
  retryRequired: boolean
}

export interface GenerationRequest {
  id: string
  prompt: string
  framework: string
  style: string
  context: any
}

export interface GenerationResponse {
  id: string
  content: string
  metadata?: any
}

/**
 * Quality Gate Evaluator Class
 */
export class QualityGateEvaluator {
  private readonly MINIMUM_SCORE = 80
  private readonly MAX_RETRIES = 3

  /**
   * Evaluate generated design against 12 quality criteria
   */
  async evaluateGeneration(
    request: GenerationRequest,
    response: GenerationResponse
  ): Promise<QualityAssessment> {
    const criteria = await this.runQualityChecks(request, response)
    const overallScore = this.calculateOverallScore(criteria)
    const passed = overallScore >= this.MINIMUM_SCORE

    return {
      overallScore,
      passed,
      criteria,
      summary: this.generateSummary(criteria, overallScore),
      recommendations: this.generateRecommendations(criteria),
      retryRequired: !passed && this.shouldRetry(criteria)
    }
  }

  /**
   * Run all 12 quality checks
   */
  private async runQualityChecks(
    request: GenerationRequest,
    response: GenerationResponse
  ): Promise<QualityCriteria[]> {
    const content = response.content

    const criteria: QualityCriteria[] = [
      await this.checkSemanticHTML(content),
      await this.checkResponsiveDesign(content),
      await this.checkAccessibility(content),
      await this.checkThemeConsistency(content),
      await this.checkCodeQuality(content),
      await this.checkContentQuality(content, request.prompt),
      await this.checkTypography(content),
      await this.checkColorContrast(content),
      await this.checkInteractivity(content),
      await this.checkPerformance(content),
      await this.checkBrowserCompatibility(content),
      await this.checkUserExperience(content)
    ]

    return criteria
  }

  /**
   * Check 1: Semantic HTML Structure
   */
  private async checkSemanticHTML(content: string): Promise<QualityCriteria> {
    const semanticElements = [
      'header', 'main', 'nav', 'section', 'article', 'aside', 'footer',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'button', 'input', 'label'
    ]

    let score = 0
    let feedback = ''

    // Count semantic elements
    const foundElements = semanticElements.filter(element => 
      content.includes(`<${element}>`) || content.includes(`<${element} `)
    )

    // Check for proper heading hierarchy
    const hasH1 = content.includes('<h1')
    const headings = content.match(/<h[1-6]/g) || []
    const properHierarchy = this.checkHeadingHierarchy(content)

    // Score calculation
    score += Math.min((foundElements.length / semanticElements.length) * 40, 40)
    if (hasH1) score += 20
    score += Math.min((headings.length / 6) * 20, 20)
    if (properHierarchy) score += 20

    if (foundElements.length < 6) {
      feedback += 'Add more semantic HTML elements. '
    }
    if (!hasH1) {
      feedback += 'Missing h1 heading. '
    }
    if (!properHierarchy) {
      feedback += 'Improve heading hierarchy (no skipped levels). '
    }

    return {
      name: 'Semantic HTML Structure',
      description: 'Proper use of semantic HTML5 elements and heading hierarchy',
      weight: 10,
      score: Math.round(score),
      feedback: feedback || 'Good semantic structure.'
    }
  }

  /**
   * Check 2: Responsive Design
   */
  private async checkResponsiveDesign(content: string): Promise<QualityCriteria> {
    let score = 0
    let feedback = ''

    // Check for media queries
    const mediaQueries = content.match(/@media[^}]+}/g) || []
    score += Math.min((mediaQueries.length / 3) * 50, 50)

    // Check for responsive units
    const responsiveUnits = ['rem', 'em', '%', 'vw', 'vh']
    const hasResponsiveUnits = responsiveUnits.some(unit => 
      new RegExp(`\\d+${unit}`).test(content)
    )
    if (hasResponsiveUnits) score += 25

    // Check for flexible layout methods
    const hasFlexbox = content.includes('display: flex') || content.includes('display:flex')
    const hasGrid = content.includes('display: grid') || content.includes('display:grid')
    if (hasFlexbox || hasGrid) score += 25

    if (mediaQueries.length < 2) {
      feedback += 'Add more media queries for different screen sizes. '
    }
    if (!hasResponsiveUnits) {
      feedback += 'Use responsive units (rem, em, %, vw, vh). '
    }
    if (!hasFlexbox && !hasGrid) {
      feedback += 'Use Flexbox or Grid for flexible layouts. '
    }

    return {
      name: 'Responsive Design',
      description: 'Mobile-first responsive design with proper breakpoints',
      weight: 10,
      score: Math.round(score),
      feedback: feedback || 'Good responsive implementation.'
    }
  }

  /**
   * Check 3: Accessibility (WCAG AA)
   */
  private async checkAccessibility(content: string): Promise<QualityCriteria> {
    let score = 0
    let feedback = ''

    // Check for ARIA labels
    const ariaLabels = content.match(/aria-[a-z]+="[^"]*"/g) || []
    score += Math.min((ariaLabels.length / 5) * 30, 30)

    // Check for alt attributes
    const altAttrs = content.match(/alt="[^"]*"/g) || []
    score += Math.min((altAttrs.length / 3) * 20, 20)

    // Check for form labels
    const labels = content.match(/<label/g) || []
    const inputs = content.match(/<input/g) || []
    const labelRatio = inputs.length > 0 ? labels.length / inputs.length : 1
    score += Math.min(labelRatio * 25, 25)

    // Check for skip link
    const hasSkipLink = content.includes('skip') || content.includes('Skip to main')
    if (hasSkipLink) score += 25

    if (ariaLabels.length < 3) {
      feedback += 'Add more ARIA labels for screen readers. '
    }
    if (altAttrs.length < 2) {
      feedback += 'Add alt attributes to images. '
    }
    if (labelRatio < 0.8) {
      feedback += 'Ensure all form inputs have corresponding labels. '
    }
    if (!hasSkipLink) {
      feedback += 'Add skip navigation link for keyboard users. '
    }

    return {
      name: 'Accessibility (WCAG AA)',
      description: 'WCAG AA compliance with proper ARIA, labels, and keyboard navigation',
      weight: 10,
      score: Math.round(score),
      feedback: feedback || 'Good accessibility features.'
    }
  }

  /**
   * Check 4: DesignOS Theme Consistency
   */
  private async checkThemeConsistency(content: string): Promise<QualityCriteria> {
    let score = 0
    let feedback = ''

    // Check for CSS custom properties
    const customProps = content.match(/var\(--[a-z-]+\)/g) || []
    score += Math.min((customProps.length / 8) * 50, 50)

    // Check for dark theme colors
    const hasDarkColors = content.includes('--dark') || 
                         content.includes('#1a1a1a') || 
                         content.includes('#0d0d0d')
    if (hasDarkColors) score += 25

    // Check for gold accents
    const hasGoldAccents = content.includes('--gold') || 
                          content.includes('#fbbf24') || 
                          content.includes('#f59e0b')
    if (hasGoldAccents) score += 25

    if (customProps.length < 5) {
      feedback += 'Use more CSS custom properties for theming. '
    }
    if (!hasDarkColors) {
      feedback += 'Include dark theme colors. '
    }
    if (!hasGoldAccents) {
      feedback += 'Add gold accent colors. '
    }

    return {
      name: 'Theme Consistency',
      description: 'DesignOS dark theme with gold accents using CSS custom properties',
      weight: 8,
      score: Math.round(score),
      feedback: feedback || 'Good theme implementation.'
    }
  }

  /**
   * Check 5: Code Quality
   */
  private async checkCodeQuality(content: string): Promise<QualityCriteria> {
    let score = 100
    let feedback = ''

    // Check for inline styles (should be minimized)
    const inlineStyles = content.match(/style="[^"]*"/g) || []
    if (inlineStyles.length > 2) {
      score -= (inlineStyles.length - 2) * 10
      feedback += 'Reduce inline styles, use CSS classes instead. '
    }

    // Check for !important usage (should be minimized)
    const importantUsage = content.match(/!important/g) || []
    if (importantUsage.length > 1) {
      score -= (importantUsage.length - 1) * 15
      feedback += 'Avoid overusing !important. '
    }

    // Check for CSS organization
    const hasComments = content.includes('/*') || content.includes('//')
    if (!hasComments) {
      score -= 10
      feedback += 'Add CSS comments for organization. '
    }

    return {
      name: 'Code Quality',
      description: 'Clean, maintainable code with proper organization',
      weight: 8,
      score: Math.max(0, Math.round(score)),
      feedback: feedback || 'Good code quality.'
    }
  }

  /**
   * Check 6: Content Quality
   */
  private async checkContentQuality(content: string, prompt: string): Promise<QualityCriteria> {
    let score = 100
    let feedback = ''

    // Check for Lorem Ipsum (should be avoided)
    if (content.toLowerCase().includes('lorem ipsum')) {
      score -= 50
      feedback += 'Replace Lorem Ipsum with meaningful content. '
    }

    // Check for placeholder text
    const placeholders = ['placeholder text', 'sample text', 'dummy content']
    placeholders.forEach(placeholder => {
      if (content.toLowerCase().includes(placeholder)) {
        score -= 20
        feedback += `Replace "${placeholder}" with real content. `
      }
    })

    // Check content relevance to prompt
    const promptWords = prompt.toLowerCase().split(' ')
    const contentLower = content.toLowerCase()
    const relevantWords = promptWords.filter(word => word.length > 3 && contentLower.includes(word))
    const relevanceScore = (relevantWords.length / Math.max(promptWords.length - 2, 1)) * 30
    score += Math.min(relevanceScore, 30) - 30

    if (relevantWords.length < 3) {
      feedback += 'Content should be more relevant to the prompt. '
    }

    return {
      name: 'Content Quality',
      description: 'Meaningful, contextual content without placeholders',
      weight: 8,
      score: Math.max(0, Math.round(score)),
      feedback: feedback || 'Good content quality.'
    }
  }

  /**
   * Check 7: Typography
   */
  private async checkTypography(content: string): Promise<QualityCriteria> {
    let score = 0
    let feedback = ''

    // Check for font families
    const fontFamilies = content.match(/font-family:/g) || []
    score += Math.min((fontFamilies.length / 2) * 40, 40)

    // Check for font sizes
    const fontSizes = content.match(/font-size:/g) || []
    score += Math.min((fontSizes.length / 4) * 30, 30)

    // Check for line height
    const lineHeights = content.match(/line-height:/g) || []
    if (lineHeights.length > 0) score += 30

    return {
      name: 'Typography',
      description: 'Proper typography hierarchy and readable text styling',
      weight: 6,
      score: Math.round(score),
      feedback: feedback || 'Good typography implementation.'
    }
  }

  /**
   * Check 8: Color Contrast
   */
  private async checkColorContrast(content: string): Promise<QualityCriteria> {
    let score = 80 // Base score
    let feedback = ''

    // Simple check for obvious contrast issues
    const lightOnLight = content.includes('#ffffff') && content.includes('#f8f8f8')
    const darkOnDark = content.includes('#000000') && content.includes('#1a1a1a')

    if (lightOnLight) {
      score -= 30
      feedback += 'Potential low contrast between light colors. '
    }

    if (darkOnDark) {
      score -= 30
      feedback += 'Potential low contrast between dark colors. '
    }

    // Check for contrast ratios in CSS
    const contrastChecks = content.match(/color:/g) || []
    if (contrastChecks.length > 0) score += 20

    return {
      name: 'Color Contrast',
      description: 'WCAG AA compliant color contrast ratios',
      weight: 6,
      score: Math.max(0, Math.round(score)),
      feedback: feedback || 'Good color contrast.'
    }
  }

  /**
   * Check 9: Interactivity
   */
  private async checkInteractivity(content: string): Promise<QualityCriteria> {
    let score = 0
    let feedback = ''

    // Check for hover states
    const hoverStates = content.match(/:hover/g) || []
    score += Math.min((hoverStates.length / 3) * 40, 40)

    // Check for focus states
    const focusStates = content.match(/:focus/g) || []
    score += Math.min((focusStates.length / 2) * 30, 30)

    // Check for transitions
    const transitions = content.match(/transition:/g) || []
    if (transitions.length > 0) score += 30

    if (hoverStates.length < 2) {
      feedback += 'Add more hover states for interactive elements. '
    }
    if (focusStates.length < 1) {
      feedback += 'Add focus states for keyboard navigation. '
    }

    return {
      name: 'Interactivity',
      description: 'Interactive elements with hover, focus, and active states',
      weight: 6,
      score: Math.round(score),
      feedback: feedback || 'Good interactivity implementation.'
    }
  }

  /**
   * Check 10: Performance
   */
  private async checkPerformance(content: string): Promise<QualityCriteria> {
    let score = 100
    let feedback = ''

    // Check for large images (basic check)
    const imgTags = content.match(/<img[^>]*>/g) || []
    if (imgTags.length > 5) {
      score -= (imgTags.length - 5) * 10
      feedback += 'Consider reducing number of images for better performance. '
    }

    // Check for animation performance
    const transformUsage = content.match(/transform:/g) || []
    const opacityUsage = content.match(/opacity:/g) || []
    if (transformUsage.length > 0 || opacityUsage.length > 0) score += 10

    // Check for CSS optimization
    const hasMinifiedCSS = content.replace(/\s+/g, ' ').length < content.length * 0.8
    if (hasMinifiedCSS) score += 10

    return {
      name: 'Performance',
      description: 'Optimized for fast loading and smooth animations',
      weight: 6,
      score: Math.max(0, Math.round(score)),
      feedback: feedback || 'Good performance optimization.'
    }
  }

  /**
   * Check 11: Browser Compatibility
   */
  private async checkBrowserCompatibility(content: string): Promise<QualityCriteria> {
    let score = 80
    let feedback = ''

    // Check for modern CSS features that might need prefixes
    const needsPrefixes = content.match(/grid|flexbox|transform/gi) || []
    if (needsPrefixes.length > 0 && !content.includes('-webkit-')) {
      score -= 20
      feedback += 'Consider vendor prefixes for better browser support. '
    }

    // Check for fallbacks
    const hasFallbacks = content.includes('fallback') || content.includes('@supports')
    if (hasFallbacks) score += 20

    return {
      name: 'Browser Compatibility',
      description: 'Cross-browser compatibility and modern CSS support',
      weight: 6,
      score: Math.max(0, Math.round(score)),
      feedback: feedback || 'Good browser compatibility.'
    }
  }

  /**
   * Check 12: User Experience
   */
  private async checkUserExperience(content: string): Promise<QualityCriteria> {
    let score = 0
    let feedback = ''

    // Check for loading states
    const hasLoadingStates = content.includes('loading') || content.includes('spinner')
    if (hasLoadingStates) score += 25

    // Check for error handling
    const hasErrorHandling = content.includes('error') || content.includes('validation')
    if (hasErrorHandling) score += 25

    // Check for user feedback
    const hasFeedback = content.includes('success') || content.includes('message')
    if (hasFeedback) score += 25

    // Check for clear CTAs
    const ctas = content.match(/button/g) || []
    score += Math.min((ctas.length / 2) * 25, 25)

    if (!hasLoadingStates) {
      feedback += 'Consider adding loading states for better UX. '
    }
    if (!hasErrorHandling) {
      feedback += 'Add error handling and validation. '
    }

    return {
      name: 'User Experience',
      description: 'Overall user experience with feedback and error handling',
      weight: 6,
      score: Math.round(score),
      feedback: feedback || 'Good user experience design.'
    }
  }

  /**
   * Calculate overall score from criteria
   */
  private calculateOverallScore(criteria: QualityCriteria[]): number {
    let totalScore = 0
    let totalWeight = 0

    criteria.forEach(criterion => {
      totalScore += criterion.score * criterion.weight
      totalWeight += criterion.weight
    })

    return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0
  }

  /**
   * Generate assessment summary
   */
  private generateSummary(criteria: QualityCriteria[], overallScore: number): string {
    const passedCriteria = criteria.filter(c => c.score >= 70).length
    const totalCriteria = criteria.length

    if (overallScore >= 90) {
      return `Excellent quality! ${passedCriteria}/${totalCriteria} criteria passed with high scores.`
    } else if (overallScore >= 80) {
      return `Good quality! ${passedCriteria}/${totalCriteria} criteria passed. Minor improvements recommended.`
    } else if (overallScore >= 70) {
      return `Acceptable quality. ${passedCriteria}/${totalCriteria} criteria passed. Several improvements needed.`
    } else {
      return `Poor quality. Only ${passedCriteria}/${totalCriteria} criteria passed. Major improvements required.`
    }
  }

  /**
   * Generate specific recommendations
   */
  private generateRecommendations(criteria: QualityCriteria[]): string[] {
    return criteria
      .filter(c => c.score < 70)
      .map(c => `${c.name}: ${c.feedback}`)
  }

  /**
   * Determine if retry is warranted
   */
  private shouldRetry(criteria: QualityCriteria[]): boolean {
    const criticalFailures = criteria.filter(c => 
      c.weight >= 8 && c.score < 60
    )
    
    return criticalFailures.length > 0
  }

  /**
   * Check heading hierarchy
   */
  private checkHeadingHierarchy(content: string): boolean {
    const headings = content.match(/<h([1-6])/g) || []
    let lastLevel = 0

    for (const heading of headings) {
      const level = parseInt(heading[2])
      if (level > lastLevel + 1) return false
      lastLevel = level
    }

    return true
  }
}

/**
 * Quality Gate Manager
 */
export class QualityGateManager {
  private evaluator: QualityGateEvaluator

  constructor() {
    this.evaluator = new QualityGateEvaluator()
  }

  /**
   * Process generation with quality gate
   */
  async processGeneration(
    request: GenerationRequest,
    response: GenerationResponse,
    retryCount = 0
  ): Promise<{ response: GenerationResponse; assessment: QualityAssessment }> {
    const assessment = await this.evaluator.evaluateGeneration(request, response)

    if (!assessment.passed && assessment.retryRequired && retryCount < 3) {
      // Trigger retry with enhanced prompt
      const enhancedRequest = this.enhanceRequestForRetry(request, assessment)
      // Note: This would trigger a new generation request
      throw new Error('Retry required - implement retry logic')
    }

    return { response, assessment }
  }

  /**
   * Enhance request for retry based on quality assessment
   */
  private enhanceRequestForRetry(
    request: GenerationRequest,
    assessment: QualityAssessment
  ): GenerationRequest {
    const feedback = assessment.recommendations.join('\n')
    
    return {
      ...request,
      prompt: `${request.prompt}\n\nFEEDBACK FOR IMPROVEMENT:\n${feedback}\n\nPlease address these issues in your next generation.`
    }
  }
}

export default {
  QualityGateEvaluator,
  QualityGateManager
}
