import { NextResponse } from 'next/server'

/**
 * GET /api/ai/app-keys
 * Returns which providers have app-managed API keys configured server-side.
 * Does NOT reveal actual key values — only boolean presence.
 */
export async function GET() {
  return NextResponse.json({
    anthropic: !!process.env.ANTHROPIC_API_KEY,
    openai: !!process.env.OPENAI_API_KEY,
    google: !!(process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY),
    cohere: !!process.env.COHERE_API_KEY,
    mistral: !!process.env.MISTRAL_API_KEY,
    replicate: !!(process.env.REPLICATE_API_TOKEN || process.env.REPLICATE_API_KEY),
    unsplash: !!process.env.UNSPLASH_ACCESS_KEY,
  })
}
