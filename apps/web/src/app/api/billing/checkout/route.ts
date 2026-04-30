import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { createCheckoutSession, createCustomer, isStripeConfigured } from '@/lib/stripe';
import { rateLimit, getClientIp } from '@/lib/security';
import { z } from 'zod';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

const CheckoutInputSchema = z.object({
  priceId: z.string()
});

export const POST = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;
  const userEmail = user.email;

  try {

    if (!isStripeConfigured) {
      return NextResponse.json({ error: 'Billing is not configured' }, { status: 501 });
    }

    const clientIp = getClientIp(request);
    await rateLimit(`billing_checkout:${userId}:${clientIp}`, 'API_DEFAULT');

    const body = await request.json();
    const { priceId } = CheckoutInputSchema.parse(body);

    const { data: userData, error: userError } = await SupabaseDB.db
      .from('users')
      .select('name, stripecustomerid')
      .eq('id', userId)
      .single();

    if (userError) throw userError;
    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let customerId = userData.stripecustomerid;

    if (!customerId) {
      const customer = await createCustomer(userEmail, userData.name || '');
      customerId = customer.id;
      
      const { error: updateError } = await SupabaseDB.db
        .from('users')
        .update({ stripecustomerid: customerId })
        .eq('id', userId);

      if (updateError) throw updateError;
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
});
