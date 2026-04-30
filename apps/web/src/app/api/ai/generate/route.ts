import { NextRequest, NextResponse } from 'next/server'
import { createSuccessResponse, createErrorResponse } from '@/lib/api-wrapper'
import { DESIGNOS_DESIGN_SYSTEM_PROMPT } from '@/lib/ai-prompts'
import { Anthropic } from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import AIProviderManager from '@/lib/ai-provider-manager'
import { styleLearningEngine } from '@/lib/ai/style-learning-engine'
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth'

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

// Extended validation schema for AI generation
const aiGenerationValidationSchema = z.object({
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
  provider?: string
  model?: string
}

async function generateWithRetry(
  prompt: string,
  options: GenerationOptions | undefined,
  user_id: string,
  maxRetries: number = 1
): Promise<{ content: string; qualityScore: number; retryCount: number; keyType: 'app_managed' | 'user_owned'; tokensUsed: number }> {
  let lastResponse = ''
  let bestScore = 0
  let retryCount = 0
  let usedKeyType: 'app_managed' | 'user_owned' = 'app_managed'
  let tokensUsed = 0

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const startTime = Date.now()
      
      // Use the specified provider and model; server-side handles defaults and cross-provider safety
      const selectedProvider = options?.provider || 'anthropic'
      const selectedModel = options?.model || AIProviderManager.getAvailableModels(selectedProvider)[0]
      
      // Try user's API keys first, fallback to app-managed
      const aiResponse = await AIProviderManager.generateResponse(
        user_id,
        selectedProvider,
        selectedModel,
        `Create a ${options?.mode || 'modern'} ${options?.style || 'minimalist'} design for a ${options?.industry || 'SaaS'} product. ${prompt}\n\nFramework: ${options?.framework || 'HTML'}\n\nRequirements:\n- Dark theme with gold accents (#FFD700)\n- Fully responsive design\n- Accessibility compliant (ARIA labels, keyboard navigation)\n- Modern CSS with Grid and Flexbox\n- Smooth animations and transitions\n- Loading states and micro-interactions\n- Semantic HTML5 structure\n- Mobile-first approach\n\nGenerate a complete, self-contained HTML document with embedded CSS and JavaScript. No explanations, just code.`,
        {
          maxTokens: options?.quality === 'ultra' ? 4000 : 2000,
          temperature: attempt === 0 ? 0.7 : 0.9, // Higher temperature for retries
          system: `${DESIGNOS_DESIGN_SYSTEM_PROMPT}${await styleLearningEngine.getPersonalizedInstructions(user_id)}`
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
        tokensUsed = aiResponse.tokensUsed || 0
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
    keyType: usedKeyType,
    tokensUsed
  }
}

export const POST = withAuthRefresh(async (req: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const body = await req.json()
  const { prompt, options, provider, model } = body

  if (!prompt) {
    return createErrorResponse('Prompt is required', 400)
  }

  // Check onboarding completion
  if (!user.hasCompletedOnboarding) {
    return createErrorResponse('Onboarding required. Please complete onboarding first.', 403)
  }

  // Create a streaming response
  const encoder = new TextEncoder()
  const stream = new TransformStream()
  const writer = stream.writable.getWriter()

  // Start generation in background
  const generateContent = async () => {
    try {
      const startTime = Date.now()
      
      // Send initial chunk
      await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'start', message: 'Starting generation...' })}\n\n`))

      // Start heartbeat to keep connection alive
      const heartbeat = setInterval(async () => {
        try {
          await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'heartbeat', timestamp: Date.now() })}\n\n`))
        } catch (e) {
          clearInterval(heartbeat)
        }
      }, 15000) // Every 15 seconds

      const result = await generateWithRetry(prompt, { ...options, provider, model }, user.id)
      clearInterval(heartbeat)
      const generationTime = Date.now() - startTime

      // Send content in chunks for better UX
      const content = result.content
      const chunkSize = 500 // Send content in 500-character chunks
      
      for (let i = 0; i < content.length; i += chunkSize) {
        const chunk = content.slice(i, i + chunkSize)
        await writer.write(encoder.encode(`data: ${JSON.stringify({ 
          type: 'chunk', 
          content: chunk,
          progress: Math.min((i + chunkSize) / content.length * 100, 100)
        })}\n\n`))
      }

      // Send completion metadata
      await writer.write(encoder.encode(`data: ${JSON.stringify({ 
        type: 'complete', 
        metadata: {
          qualityScore: result.qualityScore,
          generationTime,
          retryCount: result.retryCount,
          keyType: result.keyType,
          unlimitedUsage: true,
          plan: user.plan,
          tokensUsed: result.tokensUsed
        }
      })}\n\n`))

      // Save generation to database and learn from it (async)
      try {
        console.log('Saving generation to database for user:', user.id)
        styleLearningEngine.processLearningSignal(user.id, {
          ...result,
          prompt,
          ...options
        }).catch(err => console.error('Style learning failed:', err))
      } catch (error) {
        console.error('Database save failed:', error)
      }

    } catch (error) {
      console.error('Generation failed:', error)
      
      // Check for specific credit balance error
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      let enhancedError = errorMessage
      
      if (errorMessage.toLowerCase().includes('credit balance') || errorMessage.toLowerCase().includes('credits')) {
        enhancedError = "The AI service has run out of credits. You can either: 1) Add your own API key in Settings > AI Providers, or 2) Contact support to refill the service credits."
      }
      
      await writer.write(encoder.encode(`data: ${JSON.stringify({ 
        type: 'error', 
        error: enhancedError,
        requiresUserAction: errorMessage.toLowerCase().includes('credit balance') || errorMessage.toLowerCase().includes('credits'),
        actionType: errorMessage.toLowerCase().includes('credit balance') || errorMessage.toLowerCase().includes('credits') ? 'add-api-key' : null
      })}\n\n`))
    } finally {
      await writer.close()
    }
  }

  // Start generation without waiting
  generateContent()

  return new Response(stream.readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
})
