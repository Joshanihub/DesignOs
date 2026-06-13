import { NextRequest, NextResponse } from 'next/server';
import { stripe, isStripeConfigured } from '@/lib/stripe';

export async function GET(request: NextRequest) {
  try {
    if (!isStripeConfigured || !stripe) {
      return NextResponse.json({ 
        products: [],
        configured: false
      }, { status: 200 }); // Return empty success to allow fallback
    }

    // Fetch active products with their prices
    const products = await stripe.products.list({
      active: true,
      expand: ['data.default_price'],
    });

    // Fetch all active prices separately to ensure we have them all
    const prices = await stripe.prices.list({
      active: true,
    });

    // Map products to include their specific prices
    const productsWithPrices = products.data.map(product => {
      const productPrices = prices.data.filter(price => price.product === product.id);
      return {
        id: product.id,
        name: product.name,
        description: product.description,
        images: product.images,
        prices: productPrices.map(price => ({
          id: price.id,
          amount: price.unit_amount,
          currency: price.currency,
          interval: price.recurring?.interval,
        })),
        default_price: product.default_price,
      };
    });

    return NextResponse.json({ products: productsWithPrices, configured: true });
  } catch (error) {
    console.error('Failed to fetch Stripe products:', error);
    return NextResponse.json({ 
      products: [],
      error: 'Failed to fetch billing products' 
    }, { status: 500 });
  }
}
