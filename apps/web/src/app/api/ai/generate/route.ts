import { NextRequest, NextResponse } from 'next/server'
import { withAuth, ValidationSchemas, ErrorCodes, createSuccessResponse } from '@/lib/api/middleware'
import { NEXAFORGE_DESIGN_SYSTEM_PROMPT } from '@/lib/ai-prompts'
import { Anthropic } from '@anthropic-ai/sdk'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { 
  withErrorHandler,
  AuthenticationError,
  AuthorizationError,
  RateLimitError,
  AIServiceError,
  ValidationError,
  createErrorResponse
} from '@/lib/error-handler'
import AIProviderManager from '@/lib/ai-provider-manager'

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

// Extended validation schema for AI generation
const aiGenerationValidationSchema = ValidationSchemas.aiGeneration.extend({
  options: z.object({
    quality: z.enum(['standard', 'premium', 'ultra']).default('standard'),
    iterations: z.number().min(1).max(5).default(1),
    includeAnalytics: z.boolean().default(false),
  }).optional(),
})

// Quality scoring system
function calculateQualityScore(
  prompt: string,
  response: string,
  tokensInput: number,
  tokensOutput: number,
  generationTime: number
): number {
  let score = 50 // Base score

  // Prompt quality factors
  if (prompt.length >= 50) score += 10
  if (prompt.length >= 200) score += 10
  if (prompt.includes('responsive') || prompt.includes('mobile')) score += 5
  if (prompt.includes('accessibility') || prompt.includes('a11y')) score += 5
  if (prompt.includes('modern') || prompt.includes('contemporary')) score += 5

  // Response quality factors
  if (response.length >= 1000) score += 10
  if (response.includes('<!DOCTYPE html>')) score += 15
  if (response.includes('<style>')) score += 10
  if (response.includes('<script>')) score += 5
  if (response.includes('meta name="viewport"')) score += 5
  if (response.includes('aria-')) score += 10
  if (response.includes('responsive') || response.includes('@media')) score += 10

  // Performance factors
  const tokenRatio = tokensOutput / tokensInput
  if (tokenRatio >= 2 && tokenRatio <= 10) score += 10
  if (generationTime < 10000) score += 5 // Under 10 seconds

  // Cap at 100
  return Math.min(score, 100)
}

// Anti-slop detection
function detectAISlop(response: string): { isSlop: boolean; reasons: string[] } {
  const reasons: string[] = []
  let isSlop = false

  // Check for generic placeholders
  const placeholders = [
    'Lorem ipsum',
    'placeholder text',
    'Your content here',
    'Add your content',
    'Sample text',
    'Dummy content',
  ]

  placeholders.forEach(placeholder => {
    if (response.toLowerCase().includes(placeholder.toLowerCase())) {
      reasons.push(`Contains placeholder: ${placeholder}`)
      isSlop = true
    }
  })

  // Check for incomplete structure
  if (!response.includes('<!DOCTYPE html>')) {
    reasons.push('Missing DOCTYPE declaration')
    isSlop = true
  }

  if (!response.includes('</html>')) {
    reasons.push('Incomplete HTML structure')
    isSlop = true
  }

  // Check for missing essential elements
  if (!response.includes('<head>')) {
    reasons.push('Missing head section')
    isSlop = true
  }

  if (!response.includes('<body>')) {
    reasons.push('Missing body section')
    isSlop = true
  }

  // Check for generic class names
  const genericClasses = ['div1', 'div2', 'container1', 'box1', 'element1']
  genericClasses.forEach(className => {
    if (response.includes(className)) {
      reasons.push(`Generic class name: ${className}`)
      isSlop = true
    }
  })

  // Check for inline styles (should be in CSS)
  const inlineStyleCount = (response.match(/style=/g) || []).length
  if (inlineStyleCount > 5) {
    reasons.push('Excessive inline styles')
    isSlop = true
  }

  return { isSlop, reasons }
}

// Retry mechanism with quality improvement
type GenerationOptions = {
  quality?: 'standard' | 'premium' | 'ultra'
  mode?: string
  style?: string
  industry?: string
  framework?: 'HTML' | 'REACT' | 'NEXTJS' | 'VUE' | 'ANGULAR'
}

async function generateWithRetry(
  prompt: string,
  options: GenerationOptions | undefined,
  userId: string,
  maxRetries: number = 3
): Promise<{ content: string; qualityScore: number; retryCount: number; keyType: 'app_managed' | 'user_owned' }> {
  let lastResponse = ''
  let bestScore = 0
  let retryCount = 0
  let usedKeyType: 'app_managed' | 'user_owned' = 'app_managed'

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const startTime = Date.now()
      
      // Try user's API keys first, fallback to app-managed
      const aiResponse = await AIProviderManager.generateResponse(
        userId,
        'anthropic', // Default to Anthropic for now
        'claude-3-5-sonnet-20241022',
        `Create a ${options?.mode || 'modern'} ${options?.style || 'minimalist'} design for a ${options?.industry || 'SaaS'} product. ${prompt}\n\nFramework: ${options?.framework || 'HTML'}\n\nRequirements:\n- Dark theme with gold accents (#FFD700)\n- Fully responsive design\n- Accessibility compliant (ARIA labels, keyboard navigation)\n- Modern CSS with Grid and Flexbox\n- Smooth animations and transitions\n- Loading states and micro-interactions\n- Semantic HTML5 structure\n- Mobile-first approach\n\nGenerate a complete, self-contained HTML document with embedded CSS and JavaScript. No explanations, just code.`,
        {
          maxTokens: options?.quality === 'ultra' ? 4000 : 2000,
          temperature: attempt === 0 ? 0.7 : 0.9, // Higher temperature for retries
          system: NEXAFORGE_DESIGN_SYSTEM_PROMPT
        }
      )

      const content = aiResponse.content
      const generationTime = Date.now() - startTime
      usedKeyType = aiResponse.keyType

      // Calculate quality score
      const qualityScore = calculateQualityScore(
        prompt,
        content,
        aiResponse.tokensUsed || 0,
        aiResponse.tokensUsed || 0,
        generationTime
      )

      // Detect AI slop
      const slopDetection = detectAISlop(content)
      
      // If this is better than previous attempts, use it
      if (qualityScore > bestScore && !slopDetection.isSlop) {
        lastResponse = content
        bestScore = qualityScore
        retryCount = attempt
      }

      // If quality is good enough (80+), break
      if (qualityScore >= 80 && !slopDetection.isSlop) {
        break
      }

      // If this was the last attempt, use the best we have
      if (attempt === maxRetries && lastResponse) {
        break
      }

    } catch (error) {
      console.error(`Generation attempt ${attempt + 1} failed:`, error)
      if (attempt === maxRetries) {
        throw error
      }
    }
  }

  if (!lastResponse) {
    throw new Error('Failed to generate acceptable content after retries')
  }

  return {
    content: lastResponse,
    qualityScore: bestScore,
    retryCount,
    keyType: usedKeyType
  }
}

export const POST = withErrorHandler(async (req: NextRequest) => {
  return withAuth(req, async (user, _req, context) => {
    if (!user) {
      throw new AuthenticationError('Authentication required for AI generation')
    }

    const { prompt, mode, style, industry, framework, options } = context.validatedData
    
    // Initialize Supabase client
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Check user's AI generation limits (applies to all plans, including those with own API keys)
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('ai_generations_used, ai_generations_limit')
      .eq('clerk_id', user.id)
      .single()

    if (userError || !userData) {
      throw new AuthenticationError('Failed to verify user AI generation limits')
    }

    if (userData.ai_generations_used >= userData.ai_generations_limit) {
      throw new RateLimitError(`AI generation limit reached (${userData.ai_generations_limit} per ${user.plan.toLowerCase()} plan). Upgrade to Pro for unlimited generations.`)
    }

    // Generate design with retry mechanism
    const startTime = Date.now()
    const result = await generateWithRetry(prompt, { ...options, mode, style, industry, framework }, user.id)
    const generationTime = Date.now() - startTime

    // Save generation to database
    try {
      await supabase
        .from('ai_generations')
        .insert({
          user_id: user.id,
          prompt,
          enriched_prompt: prompt, // Use prompt as enriched prompt for now
          model: mode,
          tokens_input: 0, // Placeholder - should be calculated from actual API usage
          tokens_output: 0, // Placeholder - should be calculated from actual API usage
          generation_ms: generationTime,
          quality_score: result.qualityScore,
          retry_count: result.retryCount
        })
    } catch (error) {
      console.error('Failed to save AI generation to database:', error)
      // Continue with response even if database save fails
    }

    // Update user's generation count
    try {
      await supabase
        .from('users')
        .update({ ai_generations_used: userData.ai_generations_used + 1 })
        .eq('clerk_id', user.id)
    } catch (dbError) {
      throw new AIServiceError('Failed to update user generation count', dbError)
    }

    return createSuccessResponse({
      content: result.content,
      metadata: {
        qualityScore: result.qualityScore,
        generationTime,
        retryCount: result.retryCount,
        keyType: result.keyType,
        generationsUsed: userData.ai_generations_used + 1,
        generationsLimit: userData.ai_generations_limit,
        plan: user.plan
      }
    }, { requestId: context?.requestId || 'unknown' })
  }, {
    validationSchema: aiGenerationValidationSchema,
    requireAuth: true,
    rateLimitType: 'aiGeneration'
  })
})
