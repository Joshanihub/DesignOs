import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';
import { RateLimitError } from '@/lib/errors';
import { ensureUserInDatabase } from '@/lib/user-sync';

const ApplyInputSchema = z.object({
  html: z.string(),
  designMd: z.string(),
  css: z.string().optional()
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userEmail = request.headers.get('x-user-email');
    
    if (!userId || !userEmail) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const clientIp = getClientIp(request);
    await rateLimit(`ai_apply_design_md:${userId}:${clientIp}`, 'AI_APPLY_DESIGN_MD');

    const body = await request.json();
    const validatedInput = ApplyInputSchema.parse(body);

    const systemPrompt = `You are an elite frontend UI engineer. Your task is to apply a new design system (provided as DESIGN.md) to an existing HTML document.

You MUST follow these rules exactly:
1. Return ONLY the fully updated and valid HTML document code. No markdown formatting (\`\`\`html) around the response, no conversational filler, no explanations. Just the raw HTML code.
2. Ensure you apply the new colors, typography, spacing, and radii specified in the DESIGN.md to the HTML.
3. If the HTML uses a framework like Tailwind, update the classes to reflect the new design system (e.g., changing text-blue-500 to the new primary color, updating font families). 
4. If it uses custom CSS or inline styles, rewrite them.
5. If there are style tags, update the CSS custom properties within them.
6. The user specifically wants the "Midnight & Gold" brand design if the DESIGN.md doesn't specify otherwise, meaning dark backgrounds and gold accents. Add a style tag at the top of the body with CSS variables if they don't exist.`;

    const userPrompt = `DESIGN SYSTEM TO APPLY:
---
${validatedInput.designMd}
---

SOURCE HTML:
---
${validatedInput.html}
---

${validatedInput.css ? `SOURCE CSS:\n---\n${validatedInput.css}\n---` : ''}

Refactor the source HTML to perfectly implement the Design System above. Return ONLY the code.`;

    await ensureUserInDatabase(userId, userEmail);

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022', // Sonnet 3.5 is best for large code refactoring
      max_tokens: 8000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic');
    }

    let resultHtml = content.text.trim();
    
    // Clean up any stray markdown code blocks
    if (resultHtml.startsWith('\`\`\`html')) {
      resultHtml = resultHtml.replace(/^\`\`\`html\s*/i, '');
      resultHtml = resultHtml.replace(/\s*\`\`\`$/i, '');
    } else if (resultHtml.startsWith('\`\`\`')) {
      resultHtml = resultHtml.replace(/^\`\`\`\s*/i, '');
      resultHtml = resultHtml.replace(/\s*\`\`\`$/i, '');
    }

    return NextResponse.json({ html: resultHtml });

  } catch (error) {
    console.error('Design MD application error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input format', details: error.issues },
        { status: 400 }
      );
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded', type: 'rate_limit' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to apply design system', type: 'server_error' },
      { status: 500 }
    );
  }
}
