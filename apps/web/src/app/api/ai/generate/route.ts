import { NextRequest, NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { rateLimit, getClientIp, validateInput, sanitizeQuery } from '@/lib/security'
import { RateLimitError, ValidationError } from '@/lib/errors'
import { SecureDatabase } from '@/lib/database-security'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const MASTER_PROMPT = `You are a frontend design AI assistant.
Generate production-ready, responsive web designs based on user requirements.

PRINCIPLES:
1. Generate complete, working HTML with embedded CSS
2. Ensure designs are responsive and accessible
3. Use semantic HTML and modern CSS practices
4. Include proper hover, focus, and active states
5. Optimize for performance and user experience

OUTPUT FORMAT: Return valid, self-contained HTML with embedded CSS.
Include design metadata as an HTML comment.`

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting for AI generation
    const clientIp = getClientIp(request)
    await rateLimit(`ai_generate:${user.id}:${clientIp}`, 'AI_GENERATE')

    const body = await request.json()
    const { 
      prompt, 
      framework = 'HTML', 
      style = 'modern', 
      systemPrompt,
      messages = []
    } = body

    // Normalize framework to uppercase for validation
    const normalizedFramework = framework.toUpperCase()

    // Validate inputs with proper schema
    const validatedPrompt = validateInput(z.string().min(10).max(2000), prompt)
    const validatedFramework = validateInput(z.enum(['HTML', 'REACT', 'VUE', 'NEXTJS']), normalizedFramework)
    const validatedStyle = validateInput(z.string().min(1).max(50), style)

    // Sanitize prompt
    const sanitizedPrompt = sanitizeQuery(validatedPrompt.trim())

    // Track AI generation
    const startTime = Date.now()
    const generation = await SecureDatabase.trackAIGeneration(user.id, {
      prompt: sanitizedPrompt,
      model: 'claude-3-sonnet-20240229',
      tokensUsed: 0, // Will be updated after generation
      generationTime: 0, // Will be updated after generation
    })

    // Use custom system prompt if provided, otherwise fall back to master prompt
    const finalSystemPrompt = systemPrompt || MASTER_PROMPT

    // Build messages array - include conversation history if provided
    const apiMessages: Array<{ role: 'user' | 'assistant'; content: string }> = []

    // Add conversation history if provided
    if (messages && messages.length > 0) {
      // Filter to only include the last 10 messages to stay within token limits
      const recentMessages = messages.slice(-10).map((msg: { role: string, content: string }) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }))
      apiMessages.push(...recentMessages)
    }

    // Add the current generation request
    apiMessages.push({
      role: 'user',
      content: `${finalSystemPrompt}

USER REQUEST:
Framework: ${validatedFramework}
Style: ${validatedStyle}
Prompt: ${sanitizedPrompt}

Please generate a complete, production-ready design.`,
    })

    const stream = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 6000, // Increased for more complex designs
      messages: apiMessages,
      stream: true,
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          let totalTokens = 0
          
          for await (const chunk of stream) {
            if (chunk.type === 'content_block_delta' && 'text' in chunk.delta && chunk.delta.text) {
              totalTokens += chunk.delta.text.length
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: chunk.delta.text })}\n\n`)
              )
            }
          }
          
          // Update generation with final metrics
          const generationTime = Date.now() - startTime
          await SecureDatabase.trackAIGeneration(user.id, {
            prompt: sanitizedPrompt,
            model: 'claude-3-sonnet-20240229',
            tokensUsed: totalTokens,
            generationTime,
          })
          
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
      },
    })
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    console.error('AI Generation Error:', error)
    return NextResponse.json(
      { error: 'Failed to generate design' },
      { status: 500 }
    )
  }
}
