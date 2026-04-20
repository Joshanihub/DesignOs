import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { rateLimit, getClientIp } from '@/lib/security'
import { RateLimitError } from '@/lib/errors'
import { ensureUserInDatabase, db } from '@/lib/user-sync'

const CritiqueInputSchema = z.object({
  design: z.object({
    html: z.string(),
    css: z.string(),
    description: z.string().optional()
  }),
  context: z.object({
    purpose: z.string().optional(),
    audience: z.string().optional(),
    industry: z.string().optional()
  }).optional()
});

const CritiqueOutputSchema = z.object({
  overallScore: z.number().min(0).max(100),
  dimensions: z.object({
    visualHierarchy: z.number().min(0).max(100),
    colorHarmony: z.number().min(0).max(100),
    typography: z.number().min(0).max(100),
    whitespace: z.number().min(0).max(100),
    accessibility: z.number().min(0).max(100),
    mobileFriendliness: z.number().min(0).max(100),
    ctrPotential: z.number().min(0).max(100),
    brandConsistency: z.number().min(0).max(100),
    innovation: z.number().min(0).max(100),
    completeness: z.number().min(0).max(100)
  }),
  strengths: z.array(z.string()),
  improvements: z.array(z.object({
    dimension: z.string(),
    issue: z.string(),
    suggestion: z.string(),
    priority: z.enum(['critical', 'high', 'medium', 'low']),
    impact: z.enum(['high', 'medium', 'low'])
  })),
  detailedAnalysis: z.string(),
  recommendations: z.array(z.string()),
  actionableSteps: z.array(z.object({
    step: z.string(),
    dimension: z.string(),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    timeframe: z.string()
  }))
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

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
    await rateLimit(`ai_critique:${user.id}:${clientIp}`, 'AI_CRITIQUE')

    const body = await request.json()
    const validatedInput = CritiqueInputSchema.parse(body)

    const systemPrompt = `You are an elite design critic with 20 years of experience evaluating digital designs for Fortune 500 companies and innovative startups.

Your expertise spans:
- Visual design and aesthetic theory
- User experience and interaction design
- Accessibility and inclusive design
- Frontend development and technical implementation
- Brand strategy and marketing psychology
- Conversion rate optimization
- Mobile and responsive design
- Design innovation and trend analysis

Evaluate the design across these 10 CRITICAL DIMENSIONS:

1. VISUAL HIERARCHY (10%): Information architecture, focal points, visual flow, scan patterns, content prioritization
2. COLOR HARMONY (10%): Color theory application, contrast ratios, emotional impact, brand alignment, accessibility
3. TYPOGRAPHY (10%): Font selection, hierarchy, readability, modular scale, line height, character spacing
4. WHITESPACE (10%): Use of negative space, breathing room, visual separation, content density, balance
5. ACCESSIBILITY (10%): WCAG compliance, screen reader support, keyboard navigation, color contrast, semantic HTML
6. MOBILE FRIENDLINESS (10%): Responsive design, touch targets, mobile UX, performance on small screens
7. CTR POTENTIAL (10%): Call-to-action effectiveness, conversion psychology, button design, urgency elements
8. BRAND CONSISTENCY (10%): Visual identity, messaging consistency, brand voice, professional presentation
9. INNOVATION (10%): Creative uniqueness, original thinking, trend setting, memorable design elements
10. COMPLETENESS (10%): Feature completeness, edge cases, error states, loading states, micro-interactions

SCORING METHODOLOGY:
- 90-100: Exceptional, best-in-class, industry-leading
- 80-89: Professional, high-quality, meets standards
- 70-79: Good, functional, needs refinement
- 60-69: Fair, significant issues present
- 0-59: Poor, requires major redesign

ANALYSIS REQUIREMENTS:
- Provide specific, actionable feedback with examples
- Identify both strengths and areas for improvement
- Suggest concrete implementation steps
- Consider the target audience and business goals
- Evaluate technical implementation quality
- Assess competitive differentiation

Respond with structured JSON containing:
- overallScore: 0-100 weighted average
- dimensions: object with 10 dimension scores
- strengths: array of what works exceptionally well
- improvements: array of {dimension, issue, suggestion, priority, impact}
- detailedAnalysis: comprehensive professional critique
- recommendations: strategic recommendations for improvement
- actionableSteps: array of {step, dimension, difficulty, timeframe}`

    const userPrompt = `PROFESSIONAL DESIGN CRITIQUE REQUEST

${validatedInput.context ? `
PROJECT CONTEXT:
- Purpose: ${validatedInput.context.purpose || 'Not specified'}
- Target Audience: ${validatedInput.context.audience || 'Not specified'}
- Industry: ${validatedInput.context.industry || 'Not specified'}
` : ''}

DESIGN TO EVALUATE:
${validatedInput.design.html}

${validatedInput.design.css ? `
CSS STYLES:
${validatedInput.design.css}
` : ''}

${validatedInput.design.description ? `
DESIGNER'S NOTES:
${validatedInput.design.description}
` : ''}

Please provide a comprehensive, professional critique following the 10-dimension framework. Be thorough, specific, and provide actionable recommendations that would significantly improve this design.`

    // Ensure user exists in database
    const dbUser = await ensureUserInDatabase(user.id, user.email)

    const response = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 6000, // Increased for detailed analysis
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic');
    }

    let critiqueData;
    try {
      critiqueData = JSON.parse(content.text);
    } catch (parseError) {
      throw new Error('Failed to parse critique response');
    }

    const validatedOutput = CritiqueOutputSchema.parse(critiqueData);

    // Record critique in database (commented out until model is added)
    // await db.designCritique.create({
    //   data: {
    //     user_id: dbUser.id,
    //     overallScore: validatedOutput.overallScore,
    //     dimensions: validatedOutput.dimensions,
    //     strengths: validatedOutput.strengths,
    //     improvements: validatedOutput.improvements,
    //     recommendations: validatedOutput.recommendations,
    //     metadata: {
    //       context: validatedInput.context,
    //       designDescription: validatedInput.design.description
    //     }
    //   }
    // })

    return NextResponse.json(validatedOutput)

  } catch (error) {
    console.error('Design critique error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input format', details: error.issues },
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
      { error: 'Failed to critique design', type: 'server_error' },
      { status: 500 }
    )
  }
}
