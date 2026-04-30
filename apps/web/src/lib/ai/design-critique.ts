// Real-time Design Critique for Client-side usage
export interface DesignCritique {
  category: 'accessibility' | 'typography' | 'layout' | 'color'
  impact: 'high' | 'medium' | 'low'
  message: string
  suggestion: string
  elementId?: string
}

export interface CritiqueResult {
  score: number
  critiques: DesignCritique[]
}

export async function analyzeDesignState(state: any): Promise<CritiqueResult> {
  const critiques: DesignCritique[] = []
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
