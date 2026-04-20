---
name: payments
applies-to: billing routes, upgrade flows, plan enforcement, Stripe webhooks
---

# Payments & Billing Skill

DesignOS uses Stripe for all billing. The webhook is the source of truth.
Never trust client-side plan data alone - always verify against the DB.

## STRIPE CONFIGURATION

```typescript
// lib/stripe/index.ts
import Stripe from "stripe"

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
  typescript: true,
})

// Price IDs - store in environment variables, not hardcoded
// STRIPE_PRICE_PRO_MONTHLY=price_xxx
// STRIPE_PRICE_PRO_ANNUAL=price_xxx
// STRIPE_PRICE_TEAM_MONTHLY=price_xxx
// STRIPE_PRICE_TEAM_ANNUAL=price_xxx

export const PLAN_LIMITS = {
  FREE:       { generations: 10,  projects: 3 },
  PRO:        { generations: 200, projects: Infinity },
  TEAM:       { generations: 500, projects: Infinity },
  ENTERPRISE: { generations: Infinity, projects: Infinity },
} as const
```

## CHECKOUT SESSION CREATION

```typescript
// app/api/billing/checkout/route.ts
export async function POST(req: Request) {
  // ... auth, rate limit, validation

  const { priceId, successUrl, cancelUrl } = parsed.data

  // Create or retrieve Stripe customer
  let customerId = dbUser.stripeCustomerId
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: dbUser.email,
      name: dbUser.name ?? undefined,
      metadata: { userId: dbUser.id, supabaseId: dbUser.supabaseId },
    })
    customerId = customer.id
    await prisma.user.update({ where: { id: dbUser.id }, data: { stripeCustomerId: customerId } })
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    subscription_data: {
      metadata: { userId: dbUser.id },
      trial_period_days: 14, // 14-day free trial on Pro
    },
    allow_promotion_codes: true,
  })

  return Response.json({ data: { checkoutUrl: session.url }, error: null, meta: {} })
}
```

## STRIPE WEBHOOK - SOURCE OF TRUTH FOR PLAN UPDATES

```typescript
// app/api/webhooks/stripe/route.ts
// Always verify signature first (see api-security skill)

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const userId = subscription.metadata.userId
  if (!userId) return

  const priceId = subscription.items.data[0].price.id
  const plan = getPlanFromPriceId(priceId)
  const limits = PLAN_LIMITS[plan]
  const isActive = ["active", "trialing"].includes(subscription.status)

  await prisma.user.update({
    where: { id: userId },
    data: {
      plan: isActive ? plan : "FREE",
      aiGenerationsLimit: isActive ? limits.generations : PLAN_LIMITS.FREE.generations,
      stripeSubscriptionId: subscription.id,
      stripeSubscriptionStatus: subscription.status,
    },
  })
}

// Handle these events:
// checkout.session.completed -> activate subscription
// customer.subscription.updated -> update plan (upgrades/downgrades)
// customer.subscription.deleted -> revert to FREE
// invoice.payment_failed -> mark as past_due, send email
// invoice.payment_succeeded -> confirm active subscription
```

## PLAN GATING IN THE UI

```typescript
// components/plan-gate.tsx - wrap any Pro/Team feature
export function PlanGate({
  requiredPlan,
  children,
  fallback,
}: {
  requiredPlan: Plan
  children: React.ReactNode
  fallback?: React.ReactNode
}) {
  const { user } = useUser() // from auth hook
  const hasAccess = requirePlan(user.plan, requiredPlan)

  if (!hasAccess) {
    return fallback ?? (
      <div className="relative">
        <div className="absolute inset-0 backdrop-blur-sm bg-bg/50 rounded-lg z-10 flex items-center justify-center">
          <div className="text-center p-6">
            <div className="text-2xl mb-2">â¨</div>
            <p className="font-semibold mb-1">{requiredPlan} Feature</p>
            <p className="text-text-2 text-sm mb-4">Upgrade to access this feature</p>
            <Button href="/billing">Upgrade Now</Button>
          </div>
        </div>
        <div className="pointer-events-none opacity-30">{children}</div>
      </div>
    )
  }

  return <>{children}</>
}

// Usage:
<PlanGate requiredPlan="PRO">
  <AllExportFormats />
</PlanGate>
```

## USAGE TRACKING

```typescript
// Track AI generations, exports, and other billable events
export async function trackUsage(userId: string, event: UsageEvent) {
  // Update user counters
  await prisma.user.update({
    where: { id: userId },
    data: {
      aiGenerationsUsed: event.type === "ai_generation" ? { increment: 1 } : undefined,
      exportsUsed: event.type === "export" ? { increment: 1 } : undefined,
    },
  })

  // Create usage record for billing
  await prisma.usageRecord.create({
    data: {
      userId,
      type: event.type,
      quantity: event.quantity,
      metadata: event.metadata,
    },
  })

  // Check if user hit limits
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user.aiGenerationsUsed >= user.aiGenerationsLimit) {
    // Send notification about limit reached
    await sendLimitReachedNotification(user, "ai_generations")
  }
}
```

## BILLING PAGE COMPONENTS

```typescript
// app/billing/page.tsx
export default async function BillingPage() {
  const user = await getCurrentUser()
  const subscription = await getUserSubscription(user.id)

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Billing</h1>
      
      <CurrentPlan user={user} subscription={subscription} />
      
      <PricingCards currentPlan={user.plan} />
      
      <UsageStats userId={user.id} />
      
      <BillingHistory userId={user.id} />
    </div>
  )
}

// components/billing/current-plan.tsx
export function CurrentPlan({ user, subscription }) {
  return (
    <Card className="mb-8">
      <h2 className="text-xl font-semibold mb-4">Current Plan</h2>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold capitalize">{user.plan}</div>
          <div className="text-text-2">
            {subscription?.status === "trialing" 
              ? `Trial ends ${new Date(subscription.trial_end).toLocaleDateString()}`
              : subscription?.status === "active"
              ? `Renews ${new Date(subscription.current_period_end).toLocaleDateString()}`
              : "No active subscription"
            }
          </div>
        </div>
        <Button variant="outline" href="/billing/portal">
          Manage Subscription
        </Button>
      </div>
    </Card>
  )
}
```

## CUSTOMER PORTAL ACCESS

```typescript
// app/api/billing/portal/route.ts
export async function POST(req: Request) {
  // ... auth, validation

  const { returnUrl } = parsed.data

  if (!dbUser.stripeCustomerId) {
    return Response.json({ error: "No Stripe customer found" }, { status: 404 })
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: dbUser.stripeCustomerId,
    return_url: returnUrl,
  })

  return Response.json({ data: { portalUrl: session.url } })
}
```

## INVOICE HANDLING

```typescript
// Create and send invoices for usage-based billing
export async function createInvoice(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user.stripeCustomerId) return

  // Calculate usage for the period
  const usage = await calculateUsage(userId, periodStart, periodEnd)
  
  // Create invoice item
  await stripe.invoiceItems.create({
    customer: user.stripeCustomerId,
    amount: usage.amount,
    currency: "usd",
    description: usage.description,
  })

  // Create and send invoice
  const invoice = await stripe.invoices.create({
    customer: user.stripeCustomerId,
    auto_advance: true,
  })

  return invoice
}
```

## PLAN LIMITS ENFORCEMENT

```typescript
// lib/billing/limits.ts
export function checkUsageLimit(user: User, type: "ai_generation" | "export" | "project"): {
  allowed: boolean
  remaining: number
  limit: number
} {
  const limits = PLAN_LIMITS[user.plan]
  
  switch (type) {
    case "ai_generation":
      return {
        allowed: user.aiGenerationsUsed < limits.generations,
        remaining: limits.generations - user.aiGenerationsUsed,
        limit: limits.generations,
      }
    case "project":
      return {
        allowed: user.projectCount < limits.projects,
        remaining: limits.projects - user.projectCount,
        limit: limits.projects,
      }
    default:
      return { allowed: false, remaining: 0, limit: 0 }
  }
}

// In API routes:
const usage = checkUsageLimit(dbUser, "ai_generation")
if (!usage.allowed) {
  return Response.json({ 
    error: "Generation limit reached", 
    upgradeUrl: "/billing",
    usage 
  }, { status: 429 })
}
```

## DOWNGRADE HANDLING

```typescript
// Graceful downgrade when subscription ends
async function handleSubscriptionCancellation(subscription: Stripe.Subscription) {
  const userId = subscription.metadata.userId
  
  // Don't immediately downgrade - give grace period
  const gracePeriodEnd = new Date()
  gracePeriodEnd.setDate(gracePeriodEnd.getDate() + 7) // 7 days
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      planGracePeriodEnd: gracePeriodEnd,
      // Keep current plan until grace period ends
    },
  })

  // Schedule job to downgrade after grace period
  scheduleGracePeriodEnd(userId, gracePeriodEnd)
}
```

## BILLING WEBHOOK SECURITY

```typescript
// Always verify webhook signatures
export async function POST(req: Request) {
  const body = await req.text()
  const signature = req.headers.get("stripe-signature")!
  
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    return Response.json({ error: "Invalid signature" }, { status: 400 })
  }

  // Process event...
}
```

## METADATA TRACKING

```typescript
// Track useful metadata on Stripe objects
const customer = await stripe.customers.create({
  email: user.email,
  metadata: {
    userId: user.id,
    supabaseId: user.supabaseId,
    plan: user.plan,
    signupSource: "web", // or "mobile", "api"
  },
})

const subscription = await stripe.subscriptions.create({
  customer: customerId,
  metadata: {
    userId: user.id,
    upgradeSource: "ai_limit_reached", // Why they upgraded
  },
})
```

## BILLING ANALYTICS

```typescript
// Track billing metrics
export const billingAnalytics = {
  mrr: async () => {
    // Calculate Monthly Recurring Revenue
    const activeSubscriptions = await stripe.subscriptions.list({
      status: "active",
    })
    
    return activeSubscriptions.data.reduce((total, sub) => {
      return total + (sub.items.data[0]?.price.unit_amount || 0) / 100
    }, 0)
  },

  churnRate: async () => {
    // Calculate monthly churn rate
    const cancelledThisMonth = await stripe.subscriptions.list({
      status: "canceled",
      created: { gte: monthStart },
    })
    
    const totalActive = await stripe.subscriptions.list({
      status: "active",
    })
    
    return cancelledThisMonth.data.length / totalActive.data.length
  },

  ltv: async () => {
    // Calculate customer lifetime value
    // Implementation depends on your business model
  },
}
```
