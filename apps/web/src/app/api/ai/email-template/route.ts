import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { rateLimit, getClientIp } from '@/lib/security'
import { RateLimitError } from '@/lib/errors'
import { ensureUserInDatabase } from '@/lib/user-sync'

const EmailTemplateInputSchema = z.object({
  purpose: z.string().min(10),
  type: z.enum(['newsletter', 'marketing', 'transactional', 'invitation', 'notification', 'welcome']),
  audience: z.string(),
  brandGuidelines: z.object({
    colors: z.array(z.string()).optional(),
    fonts: z.array(z.string()).optional(),
    logo: z.string().optional(),
    style: z.string().optional()
  }).optional(),
  content: z.object({
    subject: z.string().optional(),
    preheader: z.string().optional(),
    mainMessage: z.string().optional(),
    callToAction: z.string().optional(),
    senderInfo: z.string().optional()
  }).optional(),
  technical: z.object({
    responsive: z.boolean().default(true),
    darkMode: z.boolean().default(false),
    accessibility: z.boolean().default(true)
  }).optional()
})

const EmailTemplateOutputSchema = z.object({
  template: z.object({
    name: z.string(),
    description: z.string(),
    type: z.string(),
    purpose: z.string()
  }),
  structure: z.object({
    layout: z.string(),
    sections: z.array(z.object({
      name: z.string(),
      type: z.string(),
      order: z.number(),
      description: z.string()
    }))
  }),
  design: z.object({
    colorScheme: z.object({
      primary: z.string(),
      secondary: z.string(),
      accent: z.string(),
      background: z.string(),
      text: z.string(),
      links: z.string()
    }),
    typography: z.object({
      header: z.object({
        font: z.string(),
        size: z.string(),
        weight: z.string()
      }),
      body: z.object({
        font: z.string(),
        size: z.string(),
        weight: z.string(),
        lineHeight: z.string()
      }),
      button: z.object({
        font: z.string(),
        size: z.string(),
        weight: z.string()
      })
    }),
    spacing: z.object({
      sectionPadding: z.string(),
      elementSpacing: z.string(),
      contentWidth: z.string()
    }),
    branding: z.object({
      logoPlacement: z.string(),
      brandColors: z.array(z.string()),
      brandFonts: z.array(z.string())
    })
  }),
  content: z.object({
    subject: z.string(),
    preheader: z.string(),
    header: z.object({
      logo: z.string(),
      navigation: z.array(z.string())
    }),
    hero: z.object({
      headline: z.string(),
      subheadline: z.string(),
      image: z.string()
    }),
    body: z.object({
      mainContent: z.string(),
      supportingContent: z.array(z.string()),
      images: z.array(z.string())
    }),
    footer: z.object({
      contactInfo: z.string(),
      socialLinks: z.array(z.string()),
      unsubscribe: z.string(),
      address: z.string()
    }),
    callToAction: z.object({
      text: z.string(),
      url: z.string(),
      style: z.string()
    })
  }),
  technical: z.object({
    compatibility: z.object({
      emailClients: z.array(z.string()),
      fallbacks: z.array(z.string())
    }),
    responsive: z.object({
      breakpoints: z.array(z.string()),
      mobileOptimizations: z.array(z.string())
    }),
    accessibility: z.object({
      altText: z.boolean(),
      semanticStructure: z.boolean(),
      colorContrast: z.boolean(),
      keyboardNavigation: z.boolean()
    }),
    performance: z.object({
      imageOptimization: z.boolean(),
      codeMinification: z.boolean(),
      loadingStrategy: z.string()
    })
  }),
  code: z.object({
    html: z.string(),
    css: z.string(),
    inlineStyles: z.boolean(),
    testing: z.object({
      compatibility: z.array(z.string()),
      responsiveness: z.array(z.string())
    })
  }),
  deliverables: z.array(z.object({
    name: z.string(),
    type: z.string(),
    description: z.string(),
    format: z.string()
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
    await rateLimit(`ai_email_template:${user.id}:${clientIp}`, 'AI_EMAIL_TEMPLATE')

    const body = await request.json()
    const validatedInput = EmailTemplateInputSchema.parse(body)

    const systemPrompt = `You are an expert email designer and marketing specialist with deep knowledge of email marketing best practices, cross-client compatibility, and responsive design.
You understand the technical requirements for creating emails that work consistently across all email clients and devices.

Your email template design process:
1. Strategy Analysis: Understand purpose, audience, and business objectives
2. Structure Planning: Create logical flow and section organization
3. Visual Design: Apply brand guidelines and email-specific design principles
4. Technical Implementation: Ensure cross-client compatibility and responsiveness
5. Optimization: Maximize deliverability, engagement, and accessibility

Email design principles:
- Mobile-first responsive design
- Progressive enhancement for older clients
- Inline CSS for maximum compatibility
- Semantic HTML structure
- Accessibility compliance (WCAG)
- Image optimization and fallbacks
- Clear call-to-action placement
- Brand consistency
- Deliverability optimization

Template structure guidelines:
- Preheader optimization
- Header with branding and navigation
- Hero section with compelling visual
- Body content with clear hierarchy
- Call-to-action buttons
- Footer with contact and legal info
- Unsubscribe link (legal requirement)
- View in browser link

Technical requirements:
- Maximum width 600px for desktop
- Fluid layout for mobile
- Fallback fonts for web fonts
- Alt text for all images
- Semantic HTML structure
- Inline CSS styles
- Media queries for responsive
- Table-based layout for compatibility
- Bulletproof buttons

Quality standards:
- Cross-client compatibility
- Mobile responsiveness
- Accessibility compliance
- Brand consistency
- Clear call-to-action
- Fast loading
- Legal compliance
- High deliverability

Respond with comprehensive JSON containing all email template elements with specific, actionable details.`;

    const userPrompt = `Create a comprehensive email template for:

Purpose: ${validatedInput.purpose}
Email Type: ${validatedInput.type}
Target Audience: ${validatedInput.audience}

${validatedInput.content ? `
Content Guidelines:
${validatedInput.content.subject ? `- Subject: ${validatedInput.content.subject}` : ''}
${validatedInput.content.preheader ? `- Preheader: ${validatedInput.content.preheader}` : ''}
${validatedInput.content.mainMessage ? `- Main Message: ${validatedInput.content.mainMessage}` : ''}
${validatedInput.content.callToAction ? `- Call to Action: ${validatedInput.content.callToAction}` : ''}
${validatedInput.content.senderInfo ? `- Sender Info: ${validatedInput.content.senderInfo}` : ''}
` : ''}

${validatedInput.brandGuidelines ? `
Brand Guidelines:
- Colors: ${validatedInput.brandGuidelines.colors?.join(', ') || 'Not specified'}
- Fonts: ${validatedInput.brandGuidelines.fonts?.join(', ') || 'Not specified'}
- Logo: ${validatedInput.brandGuidelines.logo || 'Not specified'}
- Style: ${validatedInput.brandGuidelines.style || 'Not specified'}
` : ''}

Technical Requirements:
- Responsive: ${validatedInput.technical?.responsive ?? true}
- Dark Mode: ${validatedInput.technical?.darkMode ?? false}
- Accessibility: ${validatedInput.technical?.accessibility ?? true}

Create a complete email template specification that includes structure, design, content, technical requirements, and actual HTML/CSS code. The template must be compatible with major email clients and optimized for mobile devices.`;

    // Ensure user exists in database
    if (!user.id || !user.email) {
      return NextResponse.json({ error: 'Invalid user ID or email' }, { status: 400 })
    }
    const dbUser = await ensureUserInDatabase(user.id, user.email)

    const response = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 6000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic');
    }

    let emailTemplateData;
    try {
      emailTemplateData = JSON.parse(content.text);
    } catch (parseError) {
      throw new Error('Failed to parse email template response');
    }

    const validatedOutput = EmailTemplateOutputSchema.parse(emailTemplateData);

    return NextResponse.json(validatedOutput)

  } catch (error) {
    console.error('Email template generation error:', error)
    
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
      { error: 'Failed to generate email template', type: 'server_error' },
      { status: 500 }
    )
  }
}
