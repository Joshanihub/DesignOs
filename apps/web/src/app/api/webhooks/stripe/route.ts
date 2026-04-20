import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handleWebhook, stripe } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
    }

    const event = await handleWebhook(rawBody, signature);

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        if (session.customer) {
          await prisma.user.updateMany({
            where: { stripeCustomerId: session.customer },
            data: { stripeSubscriptionId: session.subscription }
          });
        }
        break;
      }
      
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        if (subscription.status === 'canceled') {
           // Provide grace period or instantly downgrade
           await prisma.user.updateMany({
            where: { stripeCustomerId: subscription.customer },
            data: { stripeSubscriptionId: null }
          });
        }
        break;
      }
      
      case 'invoice.payment_failed': {
        // Handle failed payment (e.g., notify user, downgrade access)
        break;
      }
      
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Stripe webhook error:', error.message);
    return NextResponse.json({ error: 'Webhook Error' }, { status: 400 });
  }
}
