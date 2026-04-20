import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { rateLimit, getClientIp } from '@/lib/security';
import { RateLimitError } from '@/lib/errors';
import { ensureUserInDatabase } from '@/lib/user-sync';
import { prepareHtmlForDesignExtraction, DESIGN_MD_SYSTEM_PROMPT } from '@/lib/design-md/extractor';
import { parseDesignMd } from '@/lib/design-md/parser';

const ExtractInputSchema = z.object({
  html: z.string(),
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
    
    // Rate limiting
    const clientIp = getClientIp(request);
    await rateLimit(`ai_design_md:${userId}:${clientIp}`, 'AI_EXTRACT_DESIGN_MD');

    const body = await request.json();
    const validatedInput = ExtractInputSchema.parse(body);

    const userPrompt = `Extract the design system from this HTML/CSS payload:
    
HTML:
${prepareHtmlForDesignExtraction(validatedInput.html)}

${validatedInput.css ? `CSS:\\n${validatedInput.css}` : ''}`;

    await ensureUserInDatabase(userId, userEmail);

    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307', // Haiku is fast and perfect for structured extraction
      max_tokens: 2000,
      system: DESIGN_MD_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic');
    }

    const markdownText = content.text;
    
    // Validate we can parse it
    const tokens = parseDesignMd(markdownText);

    return NextResponse.json({ markdown: markdownText, tokens });

  } catch (error) {
    console.error('Design MD extraction error:', error);
    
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
      { error: 'Failed to extract design system', type: 'server_error' },
      { status: 500 }
    );
  }
}
