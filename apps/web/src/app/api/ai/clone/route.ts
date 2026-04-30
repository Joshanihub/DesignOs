/**
 * URL Clone API - Aesthetic Style Replication
 * 
 * User pastes URL → Puppeteer screenshots it → Claude analyzes the aesthetic style → 
 * generates a new design with the same visual DNA, not the content
 */

import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import Anthropic from '@anthropic-ai/sdk'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { z } from 'zod'
import { rateLimit, getClientIp, sanitizeUrl, validateInput } from '@/lib/security'
import { ExternalServiceError, RateLimitError, ValidationError } from '@/lib/errors'
import { ensureUserInDatabase } from '@/lib/user-sync'
import { prisma as db } from '@/lib/prisma'
import { buildSystemPrompt, GenerationContext } from '@/lib/ai/system-prompts'
import { QualityGateManager } from '@/lib/ai/quality-gate'

export const runtime = 'nodejs'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const qualityGate = new QualityGateManager()

// Screenshot configuration
const SCREENSHOT_OPTIONS = {
  width: 1920,
  height: 1080,
  fullPage: true,
  deviceScaleFactor: 2,
  format: 'png' as const
}

// Puppeteer launch options for server environment
const PUPPETEER_OPTIONS = {
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-accelerated-2d-canvas',
    '--no-first-run',
    '--no-zygote',
    '--single-process',
    '--disable-gpu'
  ]
}

const SCREENSHOT_TIMEOUT_MS = 20_000

/**
 * Clone-specific system prompt for aesthetic analysis
 */
const CLONE_SYSTEM_PROMPT = `You are an expert design analyst with exceptional ability to extract and replicate visual aesthetics.

Your task is to analyze the uploaded screenshot of a website and recreate a NEW design with the same visual DNA (aesthetic style), but completely different content.

AESTHETIC ANALYSIS REQUIREMENTS:
1. Visual Hierarchy: Layout structure, spacing patterns, focal points
2. Color Palette: Primary, secondary, accent colors and their relationships
3. Typography: Font families, sizes, weights, line heights, spacing
4. Design Patterns: Component styles, button designs, card layouts
5. Visual Elements: Borders, shadows, gradients, animations, transitions
6. Layout System: Grid structure, responsive behavior, component organization
7. Interactive States: Hover effects, focus states, active states
8. Brand Voice: Professional, playful, minimal, bold, elegant, etc.

REPLICATION REQUIREMENTS:
- Create a NEW design with the same aesthetic style
- Use completely different content (no copying of original text/images)
- Maintain the visual DNA and design language
- Apply the same color schemes and typography patterns
- Recreate similar component styles and interactions
- Preserve the layout structure and visual hierarchy
- Generate industry-appropriate content for the new design

CONTENT GENERATION:
- Create realistic, professional content for a different industry
- Generate appropriate headlines, body copy, and CTAs
- Use placeholder images that match the aesthetic style
- Ensure all content is original and not copied from the source

OUTPUT FORMAT:
Complete, self-contained HTML with embedded CSS that captures the aesthetic essence of the original design while using entirely new content.

QUALITY STANDARDS:
- Aesthetic fidelity: 95%+ match to visual style
- Original content: 0% content copied from source
- Responsive: Works perfectly on all devices
- Accessible: WCAG AA compliant
- Interactive: All elements functional and animated`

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

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`ai_clone:${user.id}:${clientIp}`, 'AI_CLONE')

    const body = await request.json()
    const { 
      url, 
      prompt = 'Create a new design with this aesthetic style',
      framework = 'HTML', 
      style = 'modern',
      targetIndustry,
      accessibilityLevel = 'aa'
    } = body

    // Validate URL
    const validatedUrl = validateInput(z.string().url(), url)
    const sanitizedUrl = sanitizeUrl(validatedUrl)
    const screenshotUrl = await validateCloneTargetUrl(sanitizedUrl)

    // Validate other inputs
    const validatedPrompt = validateInput(z.string().min(1).max(1000), prompt)
    const validatedFramework = validateInput(z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS']), framework.toUpperCase())
    const validatedStyle = validateInput(z.string().min(1).max(50), style)
    const validatedAccessibility = validateInput(z.enum(['basic', 'aa', 'aaa']), accessibilityLevel)
    const validatedIndustry = targetIndustry ? validateInput(z.string().min(1).max(50), targetIndustry) : undefined

    // Ensure user exists in database
    if (!user.email) {
      return NextResponse.json({ error: 'Invalid user email' }, { status: 400 })
    }
    const dbUser = await ensureUserInDatabase(user.id, user.email)
    
    // Check user's AI generation limits
    if (dbUser.aigenerationsused >= dbUser.aigenerationslimit) {
      return NextResponse.json({ error: 'AI generation limit exceeded' }, { status: 429 })
    }

    // Create AI generation record
    const generation = await db.aIGeneration.create({
      data: {
        user_id: dbUser.id,
        prompt: `Clone aesthetic from: ${validatedUrl}`,
        enrichedPrompt: `Clone aesthetic from: ${validatedUrl}`,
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
      // Capture a real screenshot of the public target URL.
      const screenshotData = await takeScreenshot(screenshotUrl)

      // Build generation context
      const context: GenerationContext = {
        framework: validatedFramework,
        style: validatedStyle,
        industry: validatedIndustry,
        accessibilityLevel: validatedAccessibility as 'basic' | 'aa' | 'aaa',
        userTier: dbUser.plan.toLowerCase() as 'free' | 'pro' | 'enterprise'
      }

      // Build system prompt
      const systemPrompt = buildSystemPrompt(context)

      // Create clone analysis request
      const cloneRequest = {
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
                  media_type: 'image/png' as const,
                  data: screenshotData.base64
                }
              },
              {
                type: 'text' as const,
                text: `${CLONE_SYSTEM_PROMPT}\n\n${systemPrompt}\n\nOriginal URL: ${screenshotUrl}\nUser Request: ${validatedPrompt}\n${validatedIndustry ? `Target Industry: ${validatedIndustry}\n` : ''}Framework: ${validatedFramework}\nStyle: ${validatedStyle}\nAccessibility Level: ${validatedAccessibility.toUpperCase()}\n\nPlease analyze this screenshot and create a NEW design with the same aesthetic style but completely different content.`
              }
            ]
          }
        ],
        maxTokens: 8000,
        temperature: 0.4, // Slightly higher for creative adaptation
        stream: true
      }

      // Call Anthropic API with vision
      const stream = await anthropic.messages.create({
        model: cloneRequest.model,
        max_tokens: cloneRequest.maxTokens,
        messages: cloneRequest.messages,
        temperature: cloneRequest.temperature,
        stream: true
      })

      // Return streaming response
      const encoder = new TextEncoder()
      const readable = new ReadableStream({
        async start(controller) {
          try {
            let content = ''
            
            // Send initial status
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ 
                type: 'status',
                message: 'Screenshot captured successfully',
                url: screenshotUrl
              })}\n\n`)
            )
            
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
            const estimatedTokens = content.length / 4

            await db.aIGeneration.update({
              where: { id: generation.id },
              data: {
                tokensInput: estimatedTokens,
                tokensOutput: estimatedTokens,
                generationMs: generationTime,
              },
            })

            // Quality gate evaluation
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
      console.error('Clone API Error:', error)
      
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
    console.error('URL Clone Error:', error)
    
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

    if (error instanceof ExternalServiceError) {
      return NextResponse.json(
        { error: error.message, type: 'upstream_error' },
        { status: 502 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to clone URL',
        type: 'server_error',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    )
  }
}

async function validateCloneTargetUrl(rawUrl: string): Promise<string> {
  let parsed: URL

  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new ValidationError('Invalid URL format')
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new ValidationError('Only HTTP and HTTPS URLs are supported')
  }

  if (parsed.username || parsed.password) {
    throw new ValidationError('Authenticated URLs are not supported')
  }

  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    throw new ValidationError('Only standard public web ports are supported')
  }

  if (isDisallowedHostname(parsed.hostname)) {
    throw new ValidationError('Only public URLs are allowed')
  }

  const resolvedHosts = await lookup(parsed.hostname, { all: true, verbatim: true }).catch(() => [])
  if (resolvedHosts.length === 0) {
    throw new ValidationError('Could not resolve the target URL')
  }

  if (resolvedHosts.some(({ address }) => isDisallowedIpAddress(address))) {
    throw new ValidationError('Only public URLs are allowed')
  }

  return parsed.toString()
}

function isDisallowedHostname(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase()

  if (!normalized) {
    return true
  }

  if (['localhost', '0.0.0.0', '::1'].includes(normalized)) {
    return true
  }

  return normalized.endsWith('.local') || normalized.endsWith('.internal')
}

function isDisallowedIpAddress(address: string): boolean {
  const version = isIP(address)
  if (!version) {
    return false
  }

  if (version === 4) {
    const octets = address.split('.').map(Number)
    if (octets.length !== 4 || octets.some(Number.isNaN)) {
      return true
    }

    const [a, b] = octets
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 0) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19))
    )
  }

  const normalized = address.toLowerCase()
  return (
    normalized === '::1' ||
    normalized === '::' ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe80:')
  )
}

async function takeScreenshot(url: string): Promise<{ base64: string; width: number; height: number }> {
  let browser: any = null

  try {
    const puppeteer = (await import('puppeteer')).default
    browser = await puppeteer.launch(PUPPETEER_OPTIONS)

    const page = await (browser as any).newPage()
    await page.setViewport({
      width: SCREENSHOT_OPTIONS.width,
      height: SCREENSHOT_OPTIONS.height,
      deviceScaleFactor: SCREENSHOT_OPTIONS.deviceScaleFactor,
    })

    page.setDefaultNavigationTimeout(SCREENSHOT_TIMEOUT_MS)
    page.setDefaultTimeout(SCREENSHOT_TIMEOUT_MS)

    const response = await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: SCREENSHOT_TIMEOUT_MS,
    })

    if (!response || !response.ok()) {
      throw new ExternalServiceError(`Failed to load target URL (${response?.status() ?? 'no response'})`)
    }

    const base64 = await page.screenshot({
      type: SCREENSHOT_OPTIONS.format,
      fullPage: SCREENSHOT_OPTIONS.fullPage,
      encoding: 'base64',
    })

    if (!base64) {
      throw new ExternalServiceError('Failed to capture screenshot')
    }

    return {
      base64,
      width: SCREENSHOT_OPTIONS.width,
      height: SCREENSHOT_OPTIONS.height,
    }
  } catch (error) {
    if (error instanceof ValidationError || error instanceof ExternalServiceError) {
      throw error
    }

    throw new ExternalServiceError(
      error instanceof Error ? `Screenshot capture failed: ${error.message}` : 'Screenshot capture failed'
    )
  } finally {
    await browser?.close().catch(() => undefined)
  }
}

/**
 * GET endpoint for clone capabilities and status
 */
export async function GET() {
  return NextResponse.json({
    capabilities: {
      features: [
        'Aesthetic style extraction',
        'Visual DNA analysis',
        'Color palette detection',
        'Typography pattern matching',
        'Layout structure replication',
        'Component style recreation',
        'Responsive design adaptation',
        'Industry-specific content generation'
      ],
      supportedFormats: ['png'],
      screenshotSize: {
        width: SCREENSHOT_OPTIONS.width,
        height: SCREENSHOT_OPTIONS.height,
        deviceScaleFactor: SCREENSHOT_OPTIONS.deviceScaleFactor
      },
      restrictions: [
        'No content copying - only aesthetic replication',
        'Original content only - no plagiarism',
        'Public URLs only - no authentication',
        'Screenshot-based analysis only'
      ]
    },
    usage: {
      endpoint: '/api/ai/clone',
      method: 'POST',
      parameters: {
        url: 'URL to clone (required)',
        prompt: 'Description of desired output (optional)',
        framework: 'HTML, REACT, VUE, NEXTJS (default: HTML)',
        style: 'Design style (default: modern)',
        targetIndustry: 'Industry for new content (optional)',
        accessibilityLevel: 'basic, aa, aaa (default: aa)'
      }
    }
  })
}
