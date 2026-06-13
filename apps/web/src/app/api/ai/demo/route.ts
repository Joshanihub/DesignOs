import { NextRequest, NextResponse } from 'next/server';
import { Anthropic } from '@anthropic-ai/sdk';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'Live AI demo is not configured' }, { status: 503 });
    }

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 900,
      temperature: 0.7,
      system: 'Return only compact JSON for a design concept. No markdown. Shape: {"name":string,"framework":string,"theme":string,"components":[{"type":string,"style":string}],"colors":{"primary":string,"background":string,"text":string},"visualBrief":string}. Use polished product design language.',
      messages: [{ role: 'user', content: `Create a concise live DesignOS concept for: ${prompt}` }],
    });

    const text = message.content
      .filter((part) => part.type === 'text')
      .map((part: any) => part.text)
      .join('')
      .trim();

    const design = JSON.parse(text);

    return NextResponse.json({
      id: `demo_${crypto.randomUUID()}`,
      status: 'success',
      design: {
        ...design,
        previewUrl: `https://dummyimage.com/1200x760/${(design.colors?.background || '#09090b').replace('#', '')}/${(design.colors?.primary || '#d4af37').replace('#', '')}&text=${encodeURIComponent(design.name || 'DesignOS')}`
      },
      message: 'Live design concept generated successfully'
    });
  } catch (error) {
    console.error('AI Demo API Error:', error);
    return NextResponse.json({ error: 'Live AI demo failed' }, { status: 500 });
  }
}
