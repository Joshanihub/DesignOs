import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createCheckoutSession, createCustomer, isStripeConfigured } from '@/lib/stripe';
import { rateLimit, getClientIp } from '@/lib/security';
import { z } from 'zod';

const CheckoutInputSchema = z.object({
  priceId: z.string()
});

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    const userEmail = request.headers.get('x-user-email');
    
    if (!userId || !userEmail) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!isStripeConfigured) {
      return NextResponse.json({ error: 'Billing is not configured' }, { status: 501 });
    }

    const clientIp = getClientIp(request);
    await rateLimit(`billing_checkout:${userId}:${clientIp}`, 'API_DEFAULT');

    const body = await request.json();
    const { priceId } = CheckoutInputSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let customerId = user.stripeCustomerId;

    if (!customerId) {
      const customer = await createCustomer(userEmail, user.name || '');
      customerId = customer.id;
      
      await prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId }
      });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    const session = await createCheckoutSession(
      customerId,
      priceId,
      `${appUrl}/billing?success=true`,
      `${appUrl}/billing?canceled=true`
    );

    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.issues }, { status: 400 });
    }
    console.error('Checkout creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
