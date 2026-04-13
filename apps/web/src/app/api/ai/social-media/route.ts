import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { rateLimit, getClientIp } from '@/lib/security'
import { RateLimitError } from '@/lib/errors'
import { ensureUserInDatabase } from '@/lib/user-sync'

const SocialMediaInputSchema = z.object({
  content: z.string().min(10),
  platform: z.enum(['instagram', 'twitter', 'linkedin', 'facebook', 'tiktok', 'pinterest']),
  type: z.enum(['post', 'story', 'header', 'banner', 'ad', 'cover']),
  brandGuidelines: z.object({
    colors: z.array(z.string()).optional(),
    fonts: z.array(z.string()).optional(),
    logo: z.string().optional(),
    style: z.string().optional()
  }).optional(),
  targetAudience: z.string().optional(),
  callToAction: z.string().optional()
})

const SocialMediaOutputSchema = z.object({
  design: z.object({
    title: z.string(),
    description: z.string(),
    dimensions: z.object({
      width: z.number(),
      height: z.number(),
      unit: z.string()
    }),
    platform: z.string(),
    type: z.string()
  }),
  visualElements: z.object({
    layout: z.string(),
    composition: z.array(z.string()),
    focalPoint: z.string(),
    visualHierarchy: z.array(z.string())
  }),
  colorScheme: z.object({
    primary: z.array(z.string()),
    secondary: z.array(z.string()),
    accent: z.array(z.string()),
    background: z.string(),
    textColors: z.array(z.string())
  }),
  typography: z.object({
    headline: z.object({
      font: z.string(),
      size: z.string(),
      weight: z.string(),
      lineHeight: z.string()
    }),
    body: z.object({
      font: z.string(),
      size: z.string(),
      weight: z.string(),
      lineHeight: z.string()
    }),
    cta: z.object({
      font: z.string(),
      size: z.string(),
      weight: z.string(),
      lineHeight: z.string()
    })
  }),
  content: z.object({
    headline: z.string(),
    subheadline: z.string().optional(),
    body: z.string().optional(),
    callToAction: z.string().optional(),
    hashtags: z.array(z.string())
  }),
  imagery: z.object({
    type: z.enum(['photography', 'illustration', 'graphic', 'pattern', 'typography-only']),
    style: z.string(),
    subjects: z.array(z.string()),
    mood: z.string(),
    technicalRequirements: z.array(z.string())
  }),
  assets: z.array(z.object({
    name: z.string(),
    type: z.string(),
    description: z.string(),
    specifications: z.object({
      dimensions: z.string(),
      format: z.string(),
      resolution: z.string(),
      notes: z.string().optional()
    })
  })),
  platformGuidelines: z.object({
    bestPractices: z.array(z.string()),
    restrictions: z.array(z.string()),
    recommendations: z.array(z.string()),
    technicalSpecs: z.object({
      maxWidth: z.string(),
      maxHeight: z.string(),
      aspectRatio: z.string(),
      fileFormat: z.array(z.string()),
      fileSize: z.string()
    })
  }),
  exportOptions: z.array(z.object({
    format: z.string(),
    useCase: z.string(),
    quality: z.string(),
    notes: z.string().optional()
  }))
})

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

// Platform-specific dimensions and guidelines
const PLATFORM_SPECS = {
  instagram: {
    post: { width: 1080, height: 1080, aspectRatio: '1:1' },
    story: { width: 1080, height: 1920, aspectRatio: '9:16' },
    header: { width: 1500, height: 500, aspectRatio: '3:1' },
    banner: { width: 1500, height: 500, aspectRatio: '3:1' },
    ad: { width: 1080, height: 1080, aspectRatio: '1:1' },
    cover: { width: 1080, height: 1080, aspectRatio: '1:1' }
  },
  twitter: {
    post: { width: 1200, height: 675, aspectRatio: '16:9' },
    story: { width: 1200, height: 675, aspectRatio: '16:9' },
    header: { width: 1500, height: 500, aspectRatio: '3:1' },
    banner: { width: 1500, height: 500, aspectRatio: '3:1' },
    ad: { width: 1200, height: 675, aspectRatio: '16:9' },
    cover: { width: 1200, height: 675, aspectRatio: '16:9' }
  },
  linkedin: {
    post: { width: 1200, height: 627, aspectRatio: '1.91:1' },
    story: { width: 1200, height: 627, aspectRatio: '1.91:1' },
    header: { width: 1584, height: 396, aspectRatio: '4:1' },
    banner: { width: 1584, height: 396, aspectRatio: '4:1' },
    ad: { width: 1200, height: 627, aspectRatio: '1.91:1' },
    cover: { width: 1200, height: 627, aspectRatio: '1.91:1' }
  },
  facebook: {
    post: { width: 1200, height: 630, aspectRatio: '1.91:1' },
    story: { width: 1200, height: 630, aspectRatio: '1.91:1' },
    header: { width: 820, height: 312, aspectRatio: '2.63:1' },
    banner: { width: 820, height: 312, aspectRatio: '2.63:1' },
    ad: { width: 1200, height: 630, aspectRatio: '1.91:1' },
    cover: { width: 820, height: 312, aspectRatio: '2.63:1' }
  },
  tiktok: {
    post: { width: 1080, height: 1920, aspectRatio: '9:16' },
    story: { width: 1080, height: 1920, aspectRatio: '9:16' },
    header: { width: 1080, height: 1920, aspectRatio: '9:16' },
    banner: { width: 1080, height: 1920, aspectRatio: '9:16' },
    ad: { width: 1080, height: 1920, aspectRatio: '9:16' },
    cover: { width: 1080, height: 1920, aspectRatio: '9:16' }
  },
  pinterest: {
    post: { width: 1000, height: 1500, aspectRatio: '2:3' },
    story: { width: 1000, height: 1500, aspectRatio: '2:3' },
    header: { width: 800, height: 450, aspectRatio: '16:9' },
    banner: { width: 800, height: 450, aspectRatio: '16:9' },
    ad: { width: 1000, height: 1500, aspectRatio: '2:3' },
    cover: { width: 800, height: 450, aspectRatio: '16:9' }
  }
}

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
    await rateLimit(`ai_social_media:${user.id}:${clientIp}`, 'AI_SOCIAL_MEDIA')

    const body = await request.json()
    const validatedInput = SocialMediaInputSchema.parse(body)

    const platformSpec = PLATFORM_SPECS[validatedInput.platform][validatedInput.type]

    const systemPrompt = `You are a social media design specialist with deep expertise in creating visually compelling content for all major platforms.
You understand the unique requirements, best practices, and design principles for each social media platform and content type.

Your social media design process:
1. Platform Analysis: Consider platform-specific requirements and user behavior
2. Content Strategy: Optimize content for the platform's audience and format
3. Visual Design: Create platform-appropriate layouts and visual hierarchy
4. Technical Compliance: Ensure all designs meet platform specifications
5. Engagement Optimization: Design for maximum engagement and shareability

Social media design principles:
- Mobile-first approach
- Clear visual hierarchy
- Brand consistency
- Platform-appropriate sizing
- Accessibility compliance
- Engagement-focused design
- Technical specification adherence

Design structure guidelines:
- Dimensions: Exact pixel dimensions for the platform
- Visual Elements: Layout, composition, focal points
- Color Scheme: Platform-appropriate color usage
- Typography: Readable, hierarchy-optimized text
- Content: Platform-optimized messaging
- Imagery: Style and mood recommendations
- Assets: Specific deliverables with specifications
- Guidelines: Platform best practices and restrictions

Quality standards:
- Platform compliance
- Mobile optimization
- Brand consistency
- Engagement focus
- Technical accuracy
- Creative excellence
- Action-oriented design

Respond with comprehensive JSON containing all social media design elements with specific, actionable details.`;

    const userPrompt = `Create a comprehensive social media design for:

Content: ${validatedInput.content}
Platform: ${validatedInput.platform}
Content Type: ${validatedInput.type}
${validatedInput.targetAudience ? `Target Audience: ${validatedInput.targetAudience}` : ''}
${validatedInput.callToAction ? `Call to Action: ${validatedInput.callToAction}` : ''}

${validatedInput.brandGuidelines ? `
Brand Guidelines:
- Colors: ${validatedInput.brandGuidelines.colors?.join(', ') || 'Not specified'}
- Fonts: ${validatedInput.brandGuidelines.fonts?.join(', ') || 'Not specified'}
- Logo: ${validatedInput.brandGuidelines.logo || 'Not specified'}
- Style: ${validatedInput.brandGuidelines.style || 'Not specified'}
` : ''}

Platform Specifications:
- Dimensions: ${platformSpec.width}x${platformSpec.height}px
- Aspect Ratio: ${platformSpec.aspectRatio}

Create a complete social media design specification that includes layout, colors, typography, content, imagery suggestions, and platform-specific guidelines. The design should be optimized for engagement and brand consistency while meeting all technical requirements.`;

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

    let socialMediaData;
    try {
      socialMediaData = JSON.parse(content.text);
    } catch (parseError) {
      throw new Error('Failed to parse social media design response');
    }

    // Add platform specifications to the response
    socialMediaData.design.dimensions = {
      width: platformSpec.width,
      height: platformSpec.height,
      unit: 'px'
    }

    const validatedOutput = SocialMediaOutputSchema.parse(socialMediaData);

    return NextResponse.json(validatedOutput)

  } catch (error) {
    console.error('Social media design generation error:', error)
    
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
      { error: 'Failed to generate social media design', type: 'server_error' },
      { status: 500 }
    )
  }
}
