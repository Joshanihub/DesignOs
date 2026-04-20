import { NextRequest, NextResponse } from 'next/server'
// Using custom JWT authentication
import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { rateLimit, getClientIp } from '@/lib/security'
import { RateLimitError } from '@/lib/errors'
import { ensureUserInDatabase, db } from '@/lib/user-sync'

const BriefGenerationInputSchema = z.object({
  idea: z.string().min(10),
  context: z.object({
    projectType: z.enum(['website', 'webapp', 'mobileapp', 'component', 'email']),
    industry: z.string(),
    targetAudience: z.string(),
    goals: z.array(z.string()),
    timeline: z.string().optional(),
    budget: z.string().optional()
  }),
  constraints: z.object({
    technical: z.array(z.string()).optional(),
    design: z.array(z.string()).optional(),
    business: z.array(z.string()).optional()
  }).optional()
});

const BriefGenerationOutputSchema = z.object({
  projectSummary: z.string(),
  objectives: z.array(z.object({
    title: z.string(),
    description: z.string(),
    priority: z.enum(['high', 'medium', 'low']),
    metrics: z.array(z.string())
  })),
  targetAudience: z.object({
    primary: z.string(),
    secondary: z.array(z.string()),
    personas: z.array(z.object({
      name: z.string(),
      description: z.string(),
      needs: z.array(z.string()),
      painPoints: z.array(z.string())
    }))
  }),
  designRequirements: z.object({
    style: z.string(),
    colorPalette: z.array(z.string()),
    typography: z.string(),
    imagery: z.string(),
    brandGuidelines: z.array(z.string())
  }),
  functionalRequirements: z.array(z.object({
    feature: z.string(),
    description: z.string(),
    priority: z.enum(['must-have', 'should-have', 'nice-to-have']),
    userStories: z.array(z.string())
  })),
  technicalRequirements: z.object({
    framework: z.string(),
    performance: z.string(),
    accessibility: z.string(),
    browserSupport: z.array(z.string()),
    devices: z.array(z.string())
  }),
  deliverables: z.array(z.object({
    item: z.string(),
    description: z.string(),
    timeline: z.string()
  })),
  risksAndMitigations: z.array(z.object({
    risk: z.string(),
    probability: z.enum(['low', 'medium', 'high']),
    impact: z.enum(['low', 'medium', 'high']),
    mitigation: z.string()
  })),
  successMetrics: z.array(z.object({
    metric: z.string(),
    target: z.string(),
    measurement: z.string()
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

    // Rate limiting
    const clientIp = getClientIp(request)
    await rateLimit(`ai_brief:${user.id}:${clientIp}`, 'AI_BRIEF')

    const body = await request.json()
    const validatedInput = BriefGenerationInputSchema.parse(body)

    const systemPrompt = `You are a senior product manager and design strategist with 15+ years of experience creating comprehensive project briefs.
You excel at transforming rough ideas into detailed, actionable project specifications.

Your brief creation process follows industry best practices:
1. Discovery: Extract core requirements and constraints
2. Analysis: Identify user needs and business objectives
3. Specification: Define technical and design requirements
4. Planning: Create realistic timelines and deliverables
5. Risk Assessment: Identify potential challenges and solutions

Brief structure guidelines:
- Project Summary: Clear, concise overview (2-3 sentences)
- Objectives: SMART goals with measurable outcomes
- Target Audience: Detailed personas with needs and pain points
- Design Requirements: Style guide, brand consistency, visual direction
- Functional Requirements: Feature specifications with user stories
- Technical Requirements: Technology stack, performance, accessibility
- Deliverables: Specific outputs with timelines
- Risk Assessment: Potential issues with mitigation strategies
- Success Metrics: KPIs and measurement methods

Quality standards:
- Clear, actionable language
- Specific, measurable objectives
- User-centered approach
- Technical feasibility
- Business alignment
- Risk awareness

Respond with comprehensive JSON containing all brief sections with specific, actionable details.`;

    const userPrompt = `Create a comprehensive design brief from this idea:

Core Idea:
${validatedInput.idea}

Project Context:
- Type: ${validatedInput.context.projectType}
- Industry: ${validatedInput.context.industry}
- Target Audience: ${validatedInput.context.targetAudience}
- Goals: ${validatedInput.context.goals.join(', ')}
${validatedInput.context.timeline ? `- Timeline: ${validatedInput.context.timeline}` : ''}
${validatedInput.context.budget ? `- Budget: ${validatedInput.context.budget}` : ''}

${validatedInput.constraints ? `
Constraints:
${validatedInput.constraints.technical ? `- Technical: ${validatedInput.constraints.technical.join(', ')}` : ''}
${validatedInput.constraints.design ? `- Design: ${validatedInput.constraints.design.join(', ')}` : ''}
${validatedInput.constraints.business ? `- Business: ${validatedInput.constraints.business.join(', ')}` : ''}
` : ''}

Transform this into a detailed, professional project brief that a design and development team can execute successfully.`;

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

    let briefData;
    try {
      briefData = JSON.parse(content.text);
    } catch (parseError) {
      throw new Error('Failed to parse brief response');
    }

    const validatedOutput = BriefGenerationOutputSchema.parse(briefData);

    // Record brief generation in database (commented out until model is added)
    // await db.designBrief.create({
    //   data: {
    //     user_id: dbUser.id,
    //     idea: validatedInput.idea,
    //     projectType: validatedInput.context.projectType,
    //     industry: validatedInput.context.industry,
    //     targetAudience: validatedInput.context.targetAudience,
    //     projectSummary: validatedOutput.projectSummary,
    //     objectives: validatedOutput.objectives,
    //     designRequirements: validatedOutput.designRequirements,
    //     functionalRequirements: validatedOutput.functionalRequirements,
    //     metadata: {
    //       goals: validatedInput.context.goals,
    //       timeline: validatedInput.context.timeline,
    //       budget: validatedInput.context.budget,
    //       constraints: validatedInput.constraints
    //     }
    //   }
    // })

    return NextResponse.json(validatedOutput)

  } catch (error) {
    console.error('Brief generation error:', error)
    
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
      { error: 'Failed to generate brief', type: 'server_error' },
      { status: 500 }
    )
  }
}
