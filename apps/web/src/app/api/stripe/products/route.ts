import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      console.warn('STRIPE_SECRET_KEY not configured, returning empty products list')
      return NextResponse.json({ 
        products: [],
        error: 'Stripe not configured'
      })
    }

    const products = await stripe.products.list({
      active: true,
      limit: 10,
      expand: ['data.default_price']
    })

    const formattedProducts = products.data.map(product => ({
      id: product.id,
      name: product.name,
      description: product.description,
      image: product.images[0],
      prices: product.default_price && typeof product.default_price === 'object' && 'id' in product.default_price ? [{
        id: (product.default_price as any).id,
        currency: (product.default_price as any).currency,
        amount: (product.default_price as any).unit_amount,
        interval: (product.default_price as any).recurring?.interval || 'one_time'
      }] : []
    }))

    return NextResponse.json({ products: formattedProducts })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}
