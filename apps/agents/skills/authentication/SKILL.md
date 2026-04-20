---
name: authentication
applies-to: all auth-related code, middleware, webhooks, user access
---

# Authentication Skill (Supabase)

DesignOS uses Supabase for all authentication and user management.
Never build custom auth. Never use Clerk. Never store passwords.
Supabase handles everything - we just wire it up correctly.

## MIDDLEWARE - PROTECTS ALL DASHBOARD ROUTES

```typescript
// middleware.ts (root of the project)
import { createClient } from "@/utils/supabase/middleware"
import { NextResponse } from "next/server"

export async function middleware(req) {
  const { supabase, response } = createClient(req)

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Public routes that don't require authentication
  const isPublicRoute = [
    "/",
    "/pricing",
    "/gallery",
    "/p/",
    "/blog",
    "/docs",
    "/sign-in",
    "/sign-up",
    "/reset-password",
    "/api/webhooks",
    "/api/gallery",
  ].some(path => req.nextUrl.pathname.startsWith(path))

  // Redirect to sign-in if not authenticated and not on public route
  if (!session && !isPublicRoute) {
    const redirectUrl = new URL("/sign-in", req.url)
    redirectUrl.searchParams.set("redirectedFrom", req.nextUrl.pathname)
    return NextResponse.redirect(redirectUrl)
  }

  return response
}

export const config = {
  matcher: ["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)","/(api|trpc)(.*)"],
}
```

## USER SYNC - SUPABASE WEBHOOK TO DATABASE

When a user signs up, Supabase fires a webhook. We create the DB user row there.
This is the source of truth for user data - not Supabase's metadata.

```typescript
// app/api/webhooks/supabase/route.ts
import { createClient } from "@supabase/supabase-js"
import { prisma } from "@/lib/db"
import { Webhook } from "svix"

export async function POST(req: Request) {
  // Verify Supabase signature
  const body = await req.text()
  const wh = new Webhook(process.env.SUPABASE_WEBHOOK_SECRET!)
  let event: any
  try {
    event = wh.verify(body, {
      "svix-id": req.headers.get("svix-id")!,
      "svix-timestamp": req.headers.get("svix-timestamp")!,
      "svix-signature": req.headers.get("svix-signature")!,
    })
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 })
  }

  switch (event.type) {
    case "user.created":
      await prisma.user.create({
        data: {
          supabaseId: event.data.id,
          email: event.data.email,
          name: event.data.user_metadata?.full_name || null,
          avatar: event.data.user_metadata?.avatar_url || null,
          plan: "FREE",
          aiGenerationsLimit: 10,
          emailVerified: event.data.email_confirmed_at ? true : false,
        },
      })
      break

    case "user.updated":
      await prisma.user.update({
        where: { supabaseId: event.data.id },
        data: {
          email: event.data.email,
          name: event.data.user_metadata?.full_name || null,
          avatar: event.data.user_metadata?.avatar_url || null,
          emailVerified: event.data.email_confirmed_at ? true : false,
        },
      })
      break

    case "user.deleted":
      await prisma.user.update({
        where: { supabaseId: event.data.id },
        data: { deletedAt: new Date() }, // soft delete - preserve their data for 30 days
      })
      break
  }

  return Response.json({ received: true })
}
```

## GETTING THE CURRENT USER IN API ROUTES

Two-step process: get Supabase userId, then fetch full DB user.
Never use Supabase's user object as the DB user - they are different things.

```typescript
// lib/auth/get-db-user.ts - reuse this everywhere
import { createClient } from "@/utils/supabase/server"
import { prisma } from "@/lib/db"

export async function getDbUser() {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) return null

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
  })

  return dbUser
}

// In an API route:
const dbUser = await getDbUser()
if (!dbUser) return Response.json({ error: "Unauthorized" }, { status: 401 })
```

## GETTING CURRENT USER IN SERVER COMPONENTS

```typescript
// In a Next.js Server Component (RSC)
import { createClient } from "@/utils/supabase/server"
import { prisma } from "@/lib/db"

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect("/sign-in")

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
  })

  return <Dashboard user={dbUser} />
}
```

## PLAN GATING - CHECKING SUBSCRIPTION LEVEL

```typescript
// lib/auth/plan-gate.ts
import { Plan } from "@prisma/client"

export function requirePlan(userPlan: Plan, requiredPlan: Plan): boolean {
  const hierarchy: Record<Plan, number> = { FREE: 0, PRO: 1, TEAM: 2, ENTERPRISE: 3 }
  return hierarchy[userPlan] >= hierarchy[requiredPlan]
}

// In an API route:
if (!requirePlan(dbUser.plan, "PRO")) {
  return Response.json({ error: "Pro plan required", upgradeUrl: "/billing" }, { status: 403 })
}

// Checking generation limits:
if (dbUser.aiGenerationsUsed >= dbUser.aiGenerationsLimit) {
  return Response.json({ error: "Generation limit reached", upgradeUrl: "/billing" }, { status: 429 })
}
```

## ORGANIZATION ACCESS IN ROUTES

```typescript
// Check if user is a member of the organization that owns a resource
async function hasOrgAccess(userId: string, organizationId: string): Promise<boolean> {
  const membership = await prisma.organizationMember.findFirst({
    where: { userId, orgId: organizationId },
  })
  return !!membership
}

// Check specific role
async function hasOrgRole(userId: string, organizationId: string, role: "OWNER" | "ADMIN"): Promise<boolean> {
  const membership = await prisma.organizationMember.findFirst({
    where: { userId, orgId: organizationId, role: { in: ["OWNER", "ADMIN"] } },
  })
  return !!membership
}
```

## CLIENT-SIDE AUTH HOOKS

```typescript
// hooks/use-auth.ts
"use client"
import { createClient } from "@/utils/supabase/client"
import { useState, useEffect } from "react"

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return { user, loading, signOut }
}
```

## SIGN-IN/SIGN-UP COMPONENTS

```typescript
// components/auth/sign-in-form.tsx
"use client"
import { useState } from "react"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"

export function SignInForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      alert(error.message)
    } else {
      router.push("/dashboard")
    }
    
    setLoading(false)
  }

  return (
    <form onSubmit={handleSignIn}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? "Signing in..." : "Sign In"}
      </button>
    </form>
  )
}
```

## SOCIAL AUTHENTICATION

```typescript
// components/auth/social-auth.tsx
"use client"
import { createClient } from "@/utils/supabase/client"

export function SocialAuth() {
  const supabase = createClient()

  const signInWithProvider = async (provider: "google" | "github") => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      alert(error.message)
    }
  }

  return (
    <div>
      <button onClick={() => signInWithProvider("google")}>
        Sign in with Google
      </button>
      <button onClick={() => signInWithProvider("github")}>
        Sign in with GitHub
      </button>
    </div>
  )
}
```

## AUTH CALLBACK HANDLER

```typescript
// app/auth/callback/route.ts
import { createClient } from "@/utils/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/dashboard"

  if (code) {
    const supabase = createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
```
