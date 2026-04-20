import Stripe from 'stripe';

// Only initialize Stripe if properly configured
const stripeKey = process.env.STRIPE_SECRET_KEY;
const isConfigured = stripeKey && stripeKey.startsWith('sk_');

export const stripe = isConfigured ? new Stripe(stripeKey, {
  apiVersion: '2024-04-10',
  typescript: true,
}) : null;

export const isStripeConfigured = isConfigured;

export const getStripePlans = () => {
  // In production, these should be fetched from Stripe products API
  // For now, return empty to avoid hardcoded data
  return {}
}

export const createCustomer = async (email: string, name?: string) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }
  return await stripe.customers.create({
    email,
    name,
    metadata: {
      source: 'designos',
    },
  });
};

export const createCheckoutSession = async (
  customerId: string,
  priceId: string,
  successUrl: string,
  cancelUrl: string
) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }
  return await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: successUrl,
    cancel_url: cancelUrl,
    allow_promotion_codes: true,
    billing_address_collection: 'auto',
    customer_update: {
      address: 'auto',
      name: 'auto',
    },
  });
};

export const createBillingPortalSession = async (
  customerId: string,
  returnUrl: string
) => {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }
  return await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
};

export const handleWebhook = async (body: string, sig: string) => {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('Stripe not configured for webhooks');
  }
  
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    throw new Error(`Webhook signature verification failed: ${err}`);
  }

  return event;
};
