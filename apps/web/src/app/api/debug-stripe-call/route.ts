import { NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10',
})

export async function GET() {
  try {
    console.log('Making direct Stripe API call...')
    
    // Test direct Stripe API call
    const products = await stripe.products.list({
      active: true,
      limit: 10,
    })
    
    console.log(`Found ${products.data.length} products`)
    
    // Test with expand
    const productsWithExpand = await stripe.products.list({
      active: true,
      limit: 10,
      expand: ['data.default_price']
    })
    
    console.log(`Found ${productsWithExpand.data.length} products with expand`)

    return NextResponse.json({
      success: true,
      productsCount: products.data.length,
      productsWithExpandCount: productsWithExpand.data.length,
      products: productsWithExpand.data.map(p => ({
        id: p.id,
        name: p.name,
        hasDefaultPrice: !!p.default_price,
        defaultPriceType: typeof p.default_price,
      }))
    })
  } catch (error) {
    console.error('Direct Stripe call error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    const errorType = error && typeof error === 'object' && 'type' in error ? (error as any).type : 'unknown'
    
    return NextResponse.json({
      success: false,
      error: errorMessage,
      type: errorType,
    }, { status: 500 })
  }
}
