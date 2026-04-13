import { NextRequest, NextResponse } from 'next/server';
// Using custom JWT authentication
import { createBillingPortalSession } from '@/lib/stripe';
// Supabase server import removed - using database directly
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    // Get userId from custom JWT middleware
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Mock implementation - remove Supabase dependency
    const mockCustomerId = 'cus_mock_customer_id';
    
    // Create billing portal session
    const session = await createBillingPortalSession(
      mockCustomerId,
      `${process.env.NEXT_PUBLIC_APP_URL}/settings`
    );

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Billing portal session creation failed:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
