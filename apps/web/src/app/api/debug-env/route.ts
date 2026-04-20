import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    stripeSecretKey: process.env.STRIPE_SECRET_KEY ? 'SET' : 'NOT SET',
    stripeSecretKeyLength: process.env.STRIPE_SECRET_KEY?.length || 0,
    stripeSecretKeyPrefix: process.env.STRIPE_SECRET_KEY?.substring(0, 7) || 'NONE',
    publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? 'SET' : 'NOT SET',
    publishableKeyLength: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.length || 0,
    publishableKeyPrefix: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.substring(0, 3) || 'NONE',
    envLoadedAt: new Date().toISOString(),
  })
}
