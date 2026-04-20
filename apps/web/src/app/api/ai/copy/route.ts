import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { rateLimit, getClientIp } from '@/lib/security'
import { RateLimitError } from '@/lib/errors'
import { ensureUserInDatabase, db } from '@/lib/user-sync'

const CopyGenerationInputSchema = z.object({
  design: z.object({
    type: z.enum(['landing-page', 'dashboard', 'portfolio', 'mobile-app', 'component', 'email']),
    industry: z.string(),
    targetAudience: z.string(),
    purpose: z.string(),
    tone: z.enum(['professional', 'casual', 'friendly', 'urgent', 'luxury', 'technical', 'inspirational']),
    keyFeatures: z.array(z.string()).optional()
  }),
  existingCopy: z.string().optional(),
  brandGuidelines: z.object({
    voice: z.string().optional(),
    values: z.array(z.string()).optional(),
    keywords: z.array(z.string()).optional()
  }).optional()
});

const CopyGenerationOutputSchema = z.object({
  headline: z.string(),
  subheadline: z.string(),
  bodyCopy: z.string(),
  callToAction: z.string(),
  sections: z.array(z.object({
    title: z.string(),
    content: z.string(),
    type: z.enum(['hero', 'features', 'benefits', 'testimonials', 'pricing', 'about', 'contact'])
  })),
  metadata: z.object({
    readabilityScore: z.number().min(0).max(100),
    toneScore: z.number().min(0).max(100),
    persuasionScore: z.number().min(0).max(100),
    clarityScore: z.number().min(0).max(100)
  }),
  suggestions: z.array(z.string())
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
    await rateLimit(`ai_copy:${user.id}:${clientIp}`, 'AI_COPY')

    const body = await request.json()
    const validatedInput = CopyGenerationInputSchema.parse(body)

    const systemPrompt = `You are a senior copywriter with 10+ years of experience writing compelling copy for digital products.
You specialize in conversion-focused copy that drives action while maintaining brand voice and clarity.

Your copywriting principles:
1. Clarity First: Simple, direct language that's easy to understand
2. Benefit-Oriented: Focus on what users gain, not just features
3. Emotional Connection: Connect with audience pain points and aspirations
4. Action-Driven: Every piece should drive toward a specific action
5. Brand Consistency: Maintain consistent voice and tone
6. SEO Aware: Include relevant keywords naturally
7. Accessibility: Use clear, inclusive language

Copy structure guidelines:
- Headline: 8-12 words, attention-grabbing, benefit-focused
- Subheadline: 12-20 words, supports headline, adds context
- Body copy: Short paragraphs, scannable, benefit-driven
- CTA: Action-oriented, creates urgency, clear value proposition
- Sections: Logical flow, each with specific purpose

Quality metrics:
- Readability: 8th-grade reading level max
- Tone consistency: Matches brand voice perfectly
- Persuasion: Uses proven copywriting techniques
- Clarity: No jargon, unambiguous messaging

Respond with JSON containing:
- headline: Main attention-grabbing title
- subheadline: Supporting context
- bodyCopy: Main content
- callToAction: Action prompt
- sections: Array of content sections
- metadata: Quality scores (0-100)
- suggestions: Improvement recommendations`;

    const userPrompt = `Generate compelling copy for this design:

Design Type: ${validatedInput.design.type}
Industry: ${validatedInput.design.industry}
Target Audience: ${validatedInput.design.targetAudience}
Purpose: ${validatedInput.design.purpose}
Tone: ${validatedInput.design.tone}

${validatedInput.design.keyFeatures ? `
Key Features:
${validatedInput.design.keyFeatures.map(feature => `- ${feature}`).join('\n')}
` : ''}

${validatedInput.existingCopy ? `
Existing Copy to Improve:
${validatedInput.existingCopy}
` : ''}

${validatedInput.brandGuidelines ? `
Brand Guidelines:
- Voice: ${validatedInput.brandGuidelines.voice || 'Not specified'}
- Values: ${validatedInput.brandGuidelines.values?.join(', ') || 'Not specified'}
- Keywords: ${validatedInput.brandGuidelines.keywords?.join(', ') || 'Not specified'}
` : ''}

Create compelling, conversion-focused copy that drives action while maintaining brand consistency.`;

    // Ensure user exists in database
    if (!user.email) {
      return NextResponse.json({ error: 'Invalid user email' }, { status: 400 })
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

    let copyData;
    try {
      copyData = JSON.parse(content.text);
    } catch (parseError) {
      throw new Error('Failed to parse copy response');
    }

    const validatedOutput = CopyGenerationOutputSchema.parse(copyData);

    // Record copy generation in database (commented out until model is added)
    // await db.copyGeneration.create({
    //   data: {
    //     user_id: dbUser.id,
    //     designType: validatedInput.design.type,
    //     industry: validatedInput.design.industry,
    //     tone: validatedInput.design.tone,
    //     headline: validatedOutput.headline,
    //     subheadline: validatedOutput.subheadline,
    //     bodyCopy: validatedOutput.bodyCopy,
    //     callToAction: validatedOutput.callToAction,
    //     metadata: {
    //       readabilityScore: validatedOutput.metadata.readabilityScore,
    //       toneScore: validatedOutput.metadata.toneScore,
    //       persuasionScore: validatedOutput.metadata.persuasionScore,
    //       clarityScore: validatedOutput.metadata.clarityScore,
    //       targetAudience: validatedInput.design.targetAudience,
    //       purpose: validatedInput.design.purpose
    //     }
    //   }
    // })

    return NextResponse.json(validatedOutput)

  } catch (error) {
    console.error('Copy generation error:', error)
    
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
      { error: 'Failed to generate copy', type: 'server_error' },
      { status: 500 }
    )
  }
}
