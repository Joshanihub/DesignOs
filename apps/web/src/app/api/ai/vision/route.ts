/**
 * Vision AI API - Image to Design Conversion
 * 
 * Upload screenshot/mockup → Claude vision analyzes → generates pixel-close HTML reproduction
 * Supports JPG, PNG, WebP, PDF pages
 */

import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { rateLimit, getClientIp, validateInput } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'
import { ensureUserInDatabase } from '@/lib/user-sync'
import { prisma as db } from '@/lib/prisma'
import { buildSystemPrompt, GenerationContext } from '@/lib/ai/system-prompts'
import { QualityGateManager } from '@/lib/ai/quality-gate'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const qualityGate = new QualityGateManager()

// Supported image formats and their MIME types
const SUPPORTED_FORMATS = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg', 
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf'
} as const

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_IMAGE_DIMENSION = 4096 // 4K resolution

/**
 * Vision-specific system prompt
 */
const VISION_SYSTEM_PROMPT = `You are an expert frontend designer with exceptional visual analysis capabilities.

Your task is to analyze uploaded images (screenshots, mockups, designs) and recreate them as pixel-perfect, responsive HTML designs.

VISUAL ANALYSIS REQUIREMENTS:
1. Analyze the layout structure, spacing, and visual hierarchy
2. Identify color schemes, typography, and design patterns
3. Recognize UI components and their functionality
4. Understand the design intent and user experience flow
5. Note any interactive elements and their states

CONVERSION REQUIREMENTS:
- Recreate the design with pixel-perfect accuracy
- Use semantic HTML5 structure
- Implement responsive design that works on all devices
- Add proper hover, focus, and active states
- Include micro-interactions and smooth transitions
- Ensure WCAG AA accessibility compliance
- Use DesignOS dark theme with gold accents when appropriate

OUTPUT FORMAT:
Complete, self-contained HTML with embedded CSS that matches the uploaded design as closely as possible.

QUALITY STANDARDS:
- Visual fidelity: 95%+ match to original
- Responsive: Works perfectly on mobile, tablet, desktop
- Interactive: All buttons, links, and forms functional
- Accessible: Screen reader compatible, keyboard navigable
- Performance: Optimized for fast loading

If the image contains text content, recreate it with similar typography and messaging. If it's a mockup with placeholder content, generate realistic, industry-appropriate content.`

export async function POST(request: NextRequest) {
  try {
    // User info from custom JWT middleware
  const userId = request.headers.get('x-user-id')
  const userEmail = request.headers.get('x-user-email')
  
  if (!userId || !userEmail) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const user = {
    id: userId,
    email: userEmail
  }
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`ai_vision:${user.id}:${clientIp}`, 'AI_VISION')

    // Parse multipart form data
    const formData = await request.formData()
    const file = formData.get('file') as File
    const prompt = formData.get('prompt') as string
    const framework = formData.get('framework') as string || 'HTML'
    const style = formData.get('style') as string || 'modern'
    const accessibilityLevel = formData.get('accessibilityLevel') as string || 'aa'

    // Validate file
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file format
    const mimeType = file.type
    if (!SUPPORTED_FORMATS[mimeType as keyof typeof SUPPORTED_FORMATS]) {
      return NextResponse.json({ 
        error: `Unsupported file format. Supported formats: ${Object.keys(SUPPORTED_FORMATS).join(', ')}` 
      }, { status: 400 })
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ 
        error: `File too large. Maximum size: ${MAX_FILE_SIZE / 1024 / 1024}MB` 
      }, { status: 400 })
    }

    // Validate other inputs
    const validatedPrompt = validateInput(z.string().min(1).max(1000), prompt || 'Recreate this design')
    const validatedFramework = validateInput(z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS']), framework.toUpperCase())
    const validatedStyle = validateInput(z.string().min(1).max(50), style)
    const validatedAccessibility = validateInput(z.enum(['basic', 'aa', 'aaa']), accessibilityLevel)

    // Ensure user exists in database
    const dbUser = await ensureUserInDatabase(user.id, user.email)
    
    // Check user's AI generation limits
    if (dbUser.aigenerationsused >= dbUser.aigenerationslimit) {
      return NextResponse.json({ error: 'AI generation limit exceeded' }, { status: 429 })
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString('base64')
    const dataUrl = `data:${mimeType};base64,${base64}`

    // Build generation context
    const context: GenerationContext = {
      framework: validatedFramework,
      style: validatedStyle,
      accessibilityLevel: validatedAccessibility as 'basic' | 'aa' | 'aaa',
      userTier: dbUser.plan.toLowerCase() as 'free' | 'pro' | 'enterprise'
    }

    // Build system prompt
    const systemPrompt = buildSystemPrompt(context)

    // Create AI generation record
    const generation = await db.aIGeneration.create({
      data: {
        user_id: dbUser.id,
        prompt: `Vision analysis: ${validatedPrompt}`,
        enrichedPrompt: `Vision analysis: ${validatedPrompt}`,
        model: 'claude-3-sonnet-20240229',
        tokensInput: 0,
        tokensOutput: 0,
        generationMs: 0,
      },
    })

    // Update user's AI generation count
    await db.user.update({
      where: { id: dbUser.id },
      data: {
        aigenerationsused: dbUser.aigenerationsused + 1,
      },
    })

    const startTime = Date.now()

    try {
      // Create vision analysis request
      const visionRequest = {
        id: generation.id,
        user_id: user.id,
        provider: 'anthropic' as const,
        model: 'claude-3-sonnet-20240229',
        messages: [
          {
            role: 'user' as const,
            content: [
              {
                type: 'image' as const,
                source: {
                  type: 'base64' as const,
                  media_type: mimeType === 'application/pdf' ? 'image/jpeg' as const : mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
                  data: base64
                }
              },
              {
                type: 'text' as const,
                text: `${VISION_SYSTEM_PROMPT}\n\n${systemPrompt}\n\nUser Request: ${validatedPrompt}\n\nFramework: ${validatedFramework}\nStyle: ${validatedStyle}\nAccessibility Level: ${validatedAccessibility.toUpperCase()}\n\nPlease analyze this image and recreate it as a complete, responsive HTML design.`
              }
            ]
          }
        ],
        maxTokens: 8000, // Higher limit for vision tasks
        temperature: 0.3, // Lower temperature for more accurate reproduction
        stream: true
      }

      // Call Anthropic API with vision
      const stream = await anthropic.messages.create({
        model: visionRequest.model,
        max_tokens: visionRequest.maxTokens,
        messages: visionRequest.messages,
        temperature: visionRequest.temperature,
        stream: true
      })

      // Return streaming response
      const encoder = new TextEncoder()
      const readable = new ReadableStream({
        async start(controller) {
          try {
            let content = ''
            
            for await (const chunk of stream) {
              if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
                content += chunk.delta.text
                
                // Stream chunk to client
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ content: chunk.delta.text })}\n\n`)
                )
              }
            }

            // Update generation with final metrics
            const generationTime = Date.now() - startTime
            const estimatedTokens = content.length / 4 // Rough estimate

            await db.aIGeneration.update({
              where: { id: generation.id },
              data: {
                tokensInput: estimatedTokens,
                tokensOutput: estimatedTokens,
                generationMs: generationTime,
              },
            })

            // Quality gate evaluation (optional for vision)
            if (estimatedTokens > 1000) {
              try {
                const assessment = await qualityGate.processGeneration(
                  { id: generation.id, prompt: validatedPrompt, framework: validatedFramework, style: validatedStyle, context },
                  { id: generation.id, content }
                )
                
                // Send quality assessment to client
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ 
                    type: 'quality_assessment', 
                    assessment: assessment.assessment 
                  })}\n\n`)
                )
              } catch (qualityError) {
                console.warn('Quality gate evaluation failed:', qualityError)
              }
            }
            
            controller.enqueue(encoder.encode('data: [DONE]\n\n'))
            controller.close()
          } catch (error) {
            controller.error(error)
          }
        },
      })

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      })

    } catch (error) {
      console.error('Vision API Error:', error)
      
      // Update generation with error (metadata field removed)
      // await db.aIGeneration.update({
      //   where: { id: generation.id },
      //   data: {
      //     error: error instanceof Error ? error.message : 'Unknown error'
      //   },
      // })

      throw error
    }

  } catch (error) {
    console.error('Vision Generation Error:', error)
    
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded', type: 'rate_limit' },
        { status: 429 }
      )
    }

    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message, type: 'validation_error' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to process image',
        type: 'server_error',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    )
  }
}

/**
 * GET endpoint for vision analysis status and capabilities
 */
export async function GET() {
  return NextResponse.json({
    capabilities: {
      supportedFormats: Object.keys(SUPPORTED_FORMATS),
      maxFileSize: MAX_FILE_SIZE,
      maxImageDimension: MAX_IMAGE_DIMENSION,
      features: [
        'Layout analysis and recreation',
        'Color scheme detection',
        'Typography matching',
        'Component identification',
        'Responsive design generation',
        'Interactive element recreation',
        'Accessibility compliance',
        'DesignOS theme integration'
      ]
    },
    usage: {
      endpoint: '/api/ai/vision',
      method: 'POST',
      contentType: 'multipart/form-data',
      parameters: {
        file: 'Image file (required)',
        prompt: 'Text description of desired output (optional)',
        framework: 'HTML, REACT, VUE, NEXTJS (default: HTML)',
        style: 'Design style (default: modern)',
        accessibilityLevel: 'basic, aa, aaa (default: aa)'
      }
    }
  })
}
