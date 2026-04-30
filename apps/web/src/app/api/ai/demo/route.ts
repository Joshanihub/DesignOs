import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

/**
 * AI Demo API - Provides a simulated design generation for the homepage demo.
 * This does not consume actual AI credits and returns pre-baked or procedurally
 * generated design metadata to show off the platform's capabilities.
 */
export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Simulate "thinking" time
    await new Promise(resolve => setTimeout(resolve, 800));

    // Return a mock response that mimics a real design generation
    return NextResponse.json({
      id: `demo_${Math.random().toString(36).substring(7)}`,
      status: 'success',
      design: {
        name: prompt.substring(0, 30),
        framework: 'React',
        theme: 'Midnight & Gold',
        components: [
          { type: 'Navbar', style: 'Premium' },
          { type: 'Hero', style: 'Cinematic' },
          { type: 'Grid', style: 'Modern' },
          { type: 'Footer', style: 'Minimal' }
        ],
        colors: {
          primary: '#d4af37', // Gold
          background: '#09090b', // Dark
          text: '#ffffff'
        },
        previewUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=2070'
      },
      message: 'Design generated successfully (Demo Mode)'
    });
  } catch (error) {
    console.error('AI Demo API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
