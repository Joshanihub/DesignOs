import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Debug environment variables
    const stripeKey = process.env.STRIPE_SECRET_KEY
    const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
    
    console.log('Debug Stripe environment:')
    console.log('STRIPE_SECRET_KEY exists:', !!stripeKey)
    console.log('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY exists:', !!publishableKey)
    console.log('STRIPE_SECRET_KEY starts with sk_:', stripeKey?.startsWith('sk_'))
    console.log('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY starts with pk_:', publishableKey?.startsWith('pk_'))
    
    if (stripeKey) {
      console.log('Stripe key length:', stripeKey.length)
      console.log('Stripe key first 10 chars:', stripeKey.substring(0, 10))
    }
    
    if (publishableKey) {
      console.log('Publishable key length:', publishableKey.length)
      console.log('Publishable key first 10 chars:', publishableKey.substring(0, 10))
    }

    return NextResponse.json({
      stripeKeyExists: !!stripeKey,
      publishableKeyExists: !!publishableKey,
      stripeKeyFormat: stripeKey?.startsWith('sk_'),
      publishableKeyFormat: publishableKey?.startsWith('pk_'),
      stripeKeyLength: stripeKey?.length || 0,
      publishableKeyLength: publishableKey?.length || 0,
    })
  } catch (error) {
    console.error('Debug endpoint error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
