import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { rateLimit, getClientIp } from '@/lib/security'
import { RateLimitError } from '@/lib/errors'
import { ensureUserInDatabase } from '@/lib/user-sync'

const MoodBoardInputSchema = z.object({
  keywords: z.array(z.string()).min(1).max(10),
  style: z.enum(['modern', 'minimalist', 'bold', 'elegant', 'playful', 'corporate', 'artistic', 'vintage']).optional(),
  colorScheme: z.enum(['warm', 'cool', 'monochrome', 'vibrant', 'pastel', 'earth']).optional(),
  industry: z.string().optional(),
  description: z.string().max(500).optional()
})

const MoodBoardOutputSchema = z.object({
  title: z.string(),
  description: z.string(),
  styleTags: z.array(z.string()),
  colorPalette: z.array(z.object({
    name: z.string(),
    hex: z.string(),
    rgb: z.string(),
    usage: z.string()
  })),
  typography: z.object({
    primary: z.object({
      name: z.string(),
      category: z.string(),
      characteristics: z.array(z.string())
    }),
    secondary: z.object({
      name: z.string(),
      category: z.string(),
      characteristics: z.array(z.string())
    }),
    accent: z.object({
      name: z.string(),
      category: z.string(),
      characteristics: z.array(z.string())
    })
  }),
  imagery: z.array(z.object({
    type: z.enum(['photography', 'illustration', 'pattern', 'texture', 'iconography']),
    description: z.string(),
    style: z.string(),
    keywords: z.array(z.string()),
    source: z.string().optional()
  })),
  layoutElements: z.array(z.object({
    type: z.enum(['grid', 'asymmetrical', 'centered', 'diagonal', 'modular']),
    description: z.string(),
    bestFor: z.array(z.string())
  })),
  designPrinciples: z.array(z.object({
    principle: z.string(),
    application: z.string(),
    rationale: z.string()
  })),
  assets: z.array(z.object({
    name: z.string(),
    type: z.string(),
    description: z.string(),
    suggestedSource: z.string()
  })),
  inspiration: z.array(z.object({
    source: z.string(),
    description: z.string(),
    url: z.string().optional(),
    why: z.string()
  }))
})

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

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
    await rateLimit(`ai_mood_board:${user.id}:${clientIp}`, 'AI_MOOD_BOARD')

    const body = await request.json()
    const validatedInput = MoodBoardInputSchema.parse(body)

    const systemPrompt = `You are a creative director and visual designer with expertise in mood board creation and visual storytelling.
You excel at translating abstract concepts and keywords into compelling visual narratives that inspire design direction.

Your mood board creation process:
1. Concept Analysis: Extract core themes and emotions from keywords
2. Visual Direction: Define style, color, and typography systems
3. Asset Curation: Suggest specific imagery, patterns, and elements
4. Layout Strategy: Recommend composition and arrangement approaches
5. Design Principles: Apply fundamental design theory with rationale

Mood board structure guidelines:
- Title & Description: Evocative and inspiring
- Color Palette: 5-7 colors with specific usage contexts
- Typography System: Primary, secondary, and accent font pairings
- Imagery: Mix of photography, illustration, patterns, textures
- Layout Elements: Composition strategies and best use cases
- Design Principles: Applied theory with practical rationale
- Asset Suggestions: Specific elements to source or create
- Inspiration Sources: Real-world references and examples

Quality standards:
- Cohesive visual narrative
- Actionable and specific recommendations
- Multiple sensory elements (visual, tactile, emotional)
- Practical sourcing guidance
- Design theory justification
- Creative yet achievable direction

Respond with comprehensive JSON containing all mood board elements with specific, actionable details.`;

    const userPrompt = `Create a comprehensive mood board from these keywords and parameters:

Keywords: ${validatedInput.keywords.join(', ')}
${validatedInput.style ? `Style Preference: ${validatedInput.style}` : ''}
${validatedInput.colorScheme ? `Color Scheme: ${validatedInput.colorScheme}` : ''}
${validatedInput.industry ? `Industry Context: ${validatedInput.industry}` : ''}
${validatedInput.description ? `Additional Description: ${validatedInput.description}` : ''}

Transform these inputs into a detailed, inspiring mood board that provides clear visual direction for design projects. Include specific color recommendations, typography pairings, imagery suggestions, and layout strategies that work together cohesively.`;

    // Ensure user exists in database
    if (!user.id || !user.email) {
      return NextResponse.json({ error: 'Invalid user ID or email' }, { status: 400 })
    }
    const dbUser = await ensureUserInDatabase(user.id, user.email)

    const response = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic');
    }

    let moodBoardData;
    try {
      moodBoardData = JSON.parse(content.text);
    } catch (parseError) {
      throw new Error('Failed to parse mood board response');
    }

    const validatedOutput = MoodBoardOutputSchema.parse(moodBoardData);

    return NextResponse.json(validatedOutput)

  } catch (error) {
    console.error('Mood board generation error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input format', details: error.errors },
        { status: 400 }
      )
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded', type: 'rate_limit' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to generate mood board', type: 'server_error' },
      { status: 500 }
    )
  }
}
