import { NextRequest, NextResponse } from 'next/server';
import { Anthropic } from '@anthropic-ai/sdk';
import { z } from 'zod';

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
  score: z.number().min(0).max(100),
  categories: z.object({
    visualHierarchy: z.number().min(0).max(100),
    colorTheory: z.number().min(0).max(100),
    typography: z.number().min(0).max(100),
    layout: z.number().min(0).max(100),
    usability: z.number().min(0).max(100),
    accessibility: z.number().min(0).max(100),
    originality: z.number().min(0).max(100),
    technicalQuality: z.number().min(0).max(100)
  }),
  strengths: z.array(z.string()),
  improvements: z.array(z.object({
    area: z.string(),
    suggestion: z.string(),
    priority: z.enum(['high', 'medium', 'low'])
  })),
  detailedAnalysis: z.string(),
  recommendations: z.array(z.string())
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedInput = CritiqueInputSchema.parse(body);

    const systemPrompt = `You are a senior design critic with 15 years of experience evaluating digital designs. 
Your expertise includes visual design, UX principles, accessibility, and technical implementation.

Evaluate the design based on these criteria:
1. Visual Hierarchy (12.5%): Clear information hierarchy, focal points, scan patterns
2. Color Theory (12.5%): Color harmony, contrast, psychological impact, 60/30/10 rule
3. Typography (12.5%): Font selection, hierarchy, readability, modular scale
4. Layout (12.5%): Grid usage, spacing, alignment, responsive behavior
5. Usability (12.5%): User flow, interaction patterns, feedback, error handling
6. Accessibility (12.5%): WCAG compliance, screen reader support, keyboard navigation
7. Originality (12.5%): Creativity, uniqueness, innovation, trend awareness
8. Technical Quality (12.5%): Code quality, performance, semantic HTML, CSS best practices

Provide specific, actionable feedback. Be constructive but honest about weaknesses.
Score each category 0-100, then calculate overall score.

Respond with JSON containing:
- score: overall 0-100 score
- categories: object with 8 category scores
- strengths: array of what works well
- improvements: array of {area, suggestion, priority}
- detailedAnalysis: comprehensive critique
- recommendations: actionable next steps`;

    const userPrompt = `Critique this design:

${validatedInput.context ? `
Context:
- Purpose: ${validatedInput.context.purpose || 'Not specified'}
- Audience: ${validatedInput.context.audience || 'Not specified'}
- Industry: ${validatedInput.context.industry || 'Not specified'}
` : ''}

Design HTML:
${validatedInput.design.html}

Design CSS:
${validatedInput.design.css}

${validatedInput.design.description ? `
Design Description:
${validatedInput.design.description}
` : ''}

Provide a thorough, professional critique with specific recommendations for improvement.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    });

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

    return NextResponse.json(validatedOutput);

  } catch (error) {
    console.error('Design critique error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input format', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to critique design' },
      { status: 500 }
    );
  }
}
