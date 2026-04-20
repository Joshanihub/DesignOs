import { NextRequest, NextResponse } from 'next/server';
import { Anthropic } from '@anthropic-ai/sdk';
import { z } from 'zod';

const AccessibilityInputSchema = z.object({
  html: z.string(),
  css: z.string().optional(),
  framework: z.string().optional()
});

const AccessibilityOutputSchema = z.object({
  score: z.number().min(0).max(100),
  wcagLevel: z.enum(['A', 'AA', 'AAA', 'Non-compliant']),
  issues: z.array(z.object({
    type: z.enum(['error', 'warning', 'info']),
    category: z.enum(['semantic', 'color', 'contrast', 'keyboard', 'screen-reader', 'focus', 'language', 'images']),
    description: z.string(),
    element: z.string().optional(),
    suggestion: z.string(),
    wcagGuideline: z.string().optional(),
    priority: z.enum(['critical', 'high', 'medium', 'low'])
  })),
  fixes: z.array(z.object({
    issue: z.string(),
    solution: z.string(),
    code: z.string().optional(),
    automated: z.boolean()
  })),
  summary: z.string(),
  recommendations: z.array(z.string())
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedInput = AccessibilityInputSchema.parse(body);

    const systemPrompt = `You are an accessibility expert specializing in WCAG 2.2 compliance and digital accessibility.
Your task is to analyze HTML/CSS code for accessibility issues and provide actionable solutions.

Check for these accessibility requirements:
1. Semantic HTML: Proper use of headings, landmarks, lists, etc.
2. Color & Contrast: WCAG AA ratios (4.5:1 text, 3:1 UI)
3. Keyboard Navigation: Tab order, focus management, interactive elements
4. Screen Reader Support: ARIA labels, roles, descriptions
5. Focus Management: Visible focus indicators, logical tab order
6. Language: lang attributes, reading direction
7. Images: Alt text, decorative images, informative images
8. Forms: Labels, error handling, fieldsets, descriptions

For each issue found:
- Identify severity (critical/high/medium/low)
- Provide specific solution
- Include code fix when possible
- Reference WCAG guideline
- Determine if fix can be automated

Score accessibility 0-100 and determine WCAG compliance level.

Respond with JSON containing:
- score: overall accessibility score
- wcagLevel: A/AA/AAA/Non-compliant
- issues: array of accessibility problems
- fixes: array of specific solutions
- summary: accessibility assessment overview
- recommendations: priority improvements`;

    const userPrompt = `Analyze this code for accessibility issues:

HTML:
${validatedInput.html}

${validatedInput.css ? `
CSS:
${validatedInput.css}
` : ''}

${validatedInput.framework ? `
Framework: ${validatedInput.framework}
` : ''}

Provide a comprehensive accessibility audit with specific fixes and WCAG compliance assessment.`;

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

    let accessibilityData;
    try {
      accessibilityData = JSON.parse(content.text);
    } catch (parseError) {
      throw new Error('Failed to parse accessibility response');
    }

    const validatedOutput = AccessibilityOutputSchema.parse(accessibilityData);

    return NextResponse.json(validatedOutput);

  } catch (error) {
    console.error('Accessibility analysis error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input format', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to analyze accessibility' },
      { status: 500 }
    );
  }
}
