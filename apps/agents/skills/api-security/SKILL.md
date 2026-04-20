---
name: api-security
applies-to: every API route in apps/web/app/api/**
priority: CRITICAL - runs before any other skill
---

# API Route Security Skill

Every single API route I build for DesignOS must include all four
security layers in this exact order. No exceptions. No shortcuts.
A route is not done until all four are present and correct.

## THE FOUR MANDATORY LAYERS

### Layer 1 - Authentication (Supabase)

The very first thing in every protected handler.
If no valid session exists, return 401 immediately.
Never touch the database, never call any service before this check.

```typescript
import { createClient } from "@/utils/supabase/server"

const supabase = createClient()
const { data: { user }, error } = await supabase.auth.getUser()

if (error || !user) {
  return Response.json({ error: "Unauthorized" }, { status: 401 })
}
```

Public routes (gallery browse, published page view) are the ONLY exceptions.
Every other route requires authentication.

### Layer 2 - Rate Limiting (Redis/Upstash)

After auth, before anything else.
Use the correct limiter for the route type:

```typescript
import { rateLimiters } from "@/lib/security/rate-limit"

// Choose the right limiter:
// rateLimiters.ai       -> 10/hour FREE, 200/hour PRO
// rateLimiters.auth     -> 5/minute (login, signup adjacent routes)
// rateLimiters.api      -> 60/minute (standard CRUD)
// rateLimiters.export   -> 20/hour (export jobs)
// rateLimiters.publish  -> 10/hour (publish/unpublish)

const { success, limit, remaining, reset } = await rateLimiters.api.limit(user.id)
if (!success) {
  return Response.json(
    { error: "Rate limit exceeded", retryAfter: Math.ceil((reset - Date.now()) / 1000) },
    {
      status: 429,
      headers: {
        "X-RateLimit-Limit": String(limit),
        "X-RateLimit-Remaining": "0",
        "Retry-After": String(Math.ceil((reset - Date.now()) / 1000)),
      },
    }
  )
}
```

### Layer 3 - Input Validation (Zod)

Always use .safeParse() - never .parse() which throws.
Return 400 with field-level errors when validation fails.
Every schema lives in schemas/index.ts, never inline in routes.

```typescript
import { CreateProjectSchema } from "@/schemas"

const body = await req.json().catch(() => null)
if (!body) return Response.json({ error: "Invalid JSON" }, { status: 400 })

const parsed = CreateProjectSchema.safeParse(body)
if (!parsed.success) {
  return Response.json(
    { error: "Validation failed", details: parsed.error.flatten() },
    { status: 400 }
  )
}
const data = parsed.data // fully typed and validated from here
```

### Layer 4 - Authorization (Ownership Check)

Authentication proves who you are.
Authorization proves you own the resource you are trying to access.
These are different checks. Both are required.

```typescript
const project = await prisma.project.findUnique({
  where: { id: data.projectId },
})

if (!project) {
  return Response.json({ error: "Not found" }, { status: 404 })
}

// Check ownership - user must own the project OR be a member of its org
const hasAccess =
  project.userId === user.id ||
  (project.organizationId &&
    (await prisma.organizationMember.findFirst({
      where: { orgId: project.organizationId, userId: user.id },
    })))

if (!hasAccess) {
  return Response.json({ error: "Forbidden" }, { status: 403 })
}
```

## THE COMPLETE ROUTE TEMPLATE

Use this as the starting point for every new protected route:

```typescript
import { createClient } from "@/utils/supabase/server"
import { NextRequest } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/db"
import { rateLimiters } from "@/lib/security/rate-limit"
import { logger } from "@/lib/logger"
import { captureException } from "@sentry/nextjs"

const RequestSchema = z.object({
  // Define all expected fields here with proper types and constraints
})

export async function POST(req: NextRequest) {
  try {
    // LAYER 1: Authentication
    const supabase = createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user) return Response.json({ error: "Unauthorized" }, { status: 401 })

    // LAYER 2: Rate Limiting
    const { success } = await rateLimiters.api.limit(user.id)
    if (!success) return Response.json({ error: "Rate limit exceeded" }, { status: 429 })

    // LAYER 3: Input Validation
    const body = await req.json().catch(() => null)
    if (!body) return Response.json({ error: "Invalid JSON" }, { status: 400 })
    const parsed = RequestSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 })
    }

    // Get DB user
    const dbUser = await prisma.user.findUnique({ where: { id: user.id } })
    if (!dbUser) return Response.json({ error: "User not found" }, { status: 404 })

    // LAYER 4: Authorization (check ownership of resources)
    // ... check that dbUser owns the resource being accessed

    // BUSINESS LOGIC
    const result = await prisma.someModel.create({ data: { ...parsed.data } })

    // LOGGING
    logger.info("action.completed", { userId: user.id, action: "describe_action" })

    // CONSISTENT RESPONSE SHAPE
    return Response.json({ data: result, error: null, meta: { timestamp: new Date().toISOString() } })

  } catch (error) {
    captureException(error)
    logger.error("route.error", { error, path: req.url })
    return Response.json({ error: "Internal server error" }, { status: 500 })
  }
}
```

## SECRETS AND ENVIRONMENT VARIABLES

Never hardcode any secret in any file.
Server-only keys (no NEXT_PUBLIC_ prefix):
ANTHROPIC_API_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
SUPABASE_SERVICE_ROLE_KEY, UPSTASH_REDIS_REST_TOKEN, RESEND_API_KEY, CLOUDINARY_API_SECRET

Client-safe keys (NEXT_PUBLIC_ prefix allowed):
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

When adding a new environment variable, always add it to .env.example
with a placeholder value and a comment explaining what it is.

## WEBHOOK ROUTES

Webhook routes from Stripe and Supabase MUST verify the signature before
processing any event. An invalid signature returns 400 immediately.

```typescript
// Stripe webhook signature verification
const sig = req.headers.get("stripe-signature")!
const body = await req.text() // raw body required for signature check
let event
try {
  event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
} catch {
  return Response.json({ error: "Invalid signature" }, { status: 400 })
}

// Supabase webhook signature verification
import { createClient } from "@supabase/supabase-js"
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Verify webhook signature (implementation depends on webhook type)
```

## RESPONSE SHAPE

Every route returns the same shape. Always. No exceptions.
Success: { data: T, error: null, meta: { timestamp: string } }
Error:   { data: null, error: string, meta: { timestamp: string } }
This makes the frontend consistent and predictable.
