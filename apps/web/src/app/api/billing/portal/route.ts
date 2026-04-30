import { NextRequest, NextResponse } from 'next/server';
import { SupabaseDB } from '@/lib/database/supabase-db';
import { createBillingPortalSession, isStripeConfigured } from '@/lib/stripe';
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth';

export const POST = withAuthRefresh(async (request: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const userId = user.id;

  try {

    if (!isStripeConfigured) {
      return NextResponse.json({ error: 'Billing is not configured' }, { status: 501 });
    }

    const { data: userData, error } = await SupabaseDB.db
      .from('users')
      .select('stripecustomerid')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!userData || !userData.stripecustomerid) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    const session = await createBillingPortalSession(
      userData.stripecustomerid,
      `${appUrl}/billing`
    );

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Portal creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
});
