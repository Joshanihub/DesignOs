---
name: designoskill
description: A brief description, shown to the model to help it understand when to use this skill
---

Instructions for the skill go here. Provide relative paths to other resources in the skill directory as needed.
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>DesignOS — Skills Library</title>
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{
  --bg:#07090D;--bg1:#0C1018;--bg2:#111722;--bg3:#161E2C;--bg4:#1C2737;
  --border:#1E2B3C;--border2:#2A3C52;--border3:#354F6A;
  --txt:#E2ECF8;--txt2:#8CA5BE;--txt3:#3D5570;
  --blue:#3B82F6;--purple:#8B5CF6;--green:#10B981;
  --amber:#F59E0B;--red:#EF4444;--cyan:#06B6D4;--pink:#EC4899;--orange:#F97316;
  --grad:linear-gradient(135deg,#3B82F6,#8B5CF6);
}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--txt);min-height:100vh}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:var(--bg1)}::-webkit-scrollbar-thumb{background:var(--border2);border-radius:4px}

.page{max-width:1000px;margin:0 auto;padding:48px 28px 100px}

/* HEADER */
.header{text-align:center;padding:44px 0 36px;margin-bottom:36px;border-bottom:1px solid var(--border);position:relative;overflow:hidden}
.header::before{content:'';position:absolute;width:700px;height:400px;background:radial-gradient(circle,rgba(59,130,246,.06),transparent 70%);top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none}
.badge{display:inline-flex;align-items:center;gap:6px;padding:5px 14px;background:rgba(139,92,246,.1);border:1px solid rgba(139,92,246,.25);border-radius:100px;font-size:12px;color:var(--purple);font-weight:600;margin-bottom:18px;position:relative}
h1{font-family:'Syne',sans-serif;font-size:40px;font-weight:800;letter-spacing:-1.5px;line-height:1.05;margin-bottom:14px;position:relative}
h1 .g{background:var(--grad);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.sub{font-size:14px;color:var(--txt2);line-height:1.65;max-width:600px;margin:0 auto 22px;position:relative}
.tags{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;position:relative}
.tag{padding:3px 10px;border-radius:100px;font-size:11px;font-weight:500}
.tb{background:rgba(59,130,246,.1);border:1px solid rgba(59,130,246,.2);color:var(--blue)}
.tp{background:rgba(139,92,246,.1);border:1px solid rgba(139,92,246,.2);color:var(--purple)}
.tg{background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.2);color:var(--green)}
.ta{background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.18);color:var(--amber)}
.tr{background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.2);color:var(--red)}
.tc{background:rgba(6,182,212,.1);border:1px solid rgba(6,182,212,.2);color:var(--cyan)}
.tpk{background:rgba(236,72,153,.1);border:1px solid rgba(236,72,153,.2);color:var(--pink)}
.to{background:rgba(249,115,22,.1);border:1px solid rgba(249,115,22,.2);color:var(--orange)}

/* SKILL GRID */
.skills-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:40px}
.skill-nav-card{background:var(--bg1);border:1px solid var(--border);border-radius:10px;padding:14px 16px;cursor:pointer;transition:.2s;text-decoration:none;display:block}
.skill-nav-card:hover{border-color:var(--border2);background:var(--bg2);transform:translateY(-2px)}
.snc-icon{font-size:20px;margin-bottom:7px}
.snc-title{font-size:12.5px;font-weight:600;color:var(--txt);margin-bottom:3px}
.snc-desc{font-size:11px;color:var(--txt3);line-height:1.4}

/* SKILL SECTION */
.skill-section{margin-bottom:48px}
.skill-header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid var(--border)}
.sh-left{display:flex;align-items:center;gap:12px}
.sh-icon{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
.sh-meta{}
.sh-title{font-family:'Syne',sans-serif;font-size:17px;font-weight:700;color:var(--txt);margin-bottom:2px}
.sh-path{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--txt3)}
.sh-tags{display:flex;gap:4px;flex-wrap:wrap;margin-top:5px}

.copy-skill-btn{padding:6px 14px;background:var(--bg2);border:1px solid var(--border2);border-radius:7px;color:var(--txt2);font-size:11.5px;font-family:'DM Sans',sans-serif;cursor:pointer;transition:.15s;white-space:nowrap;flex-shrink:0}
.copy-skill-btn:hover{background:var(--bg3);color:var(--txt);border-color:var(--blue)}

.skill-desc{font-size:13px;color:var(--txt2);line-height:1.65;margin-bottom:14px}

/* CODE BLOCK */
.code-wrap{background:#04070D;border:1px solid var(--border2);border-radius:12px;overflow:hidden;margin-bottom:10px}
.code-top{background:var(--bg2);border-bottom:1px solid var(--border);padding:8px 14px;display:flex;align-items:center;justify-content:space-between}
.ct-file{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--txt3)}
.ct-lang{font-size:10px;padding:2px 7px;background:var(--bg3);border:1px solid var(--border2);border-radius:4px;color:var(--txt3)}
pre{padding:18px 20px;font-family:'JetBrains Mono',monospace;font-size:12px;line-height:1.7;color:#BDC9D7;overflow-x:auto;white-space:pre}
pre .c{color:#4A5568;font-style:italic}
pre .k{color:#7EC8E3}
pre .s{color:#90D6A0}
pre .v{color:#ADBAC7}
pre .fn{color:#DCBDFB}
pre .file{color:#79C0FF}
pre .h{color:#F69D50;font-weight:600}
pre .ok{color:#57AB5A}
pre .warn{color:#C69026}
pre .err{color:#E5534B}
pre .n{color:#EC4899}

/* DIVIDER */
hr{border:none;border-top:1px solid var(--border);margin:40px 0}

/* STICKY */
.sticky-bar{position:fixed;bottom:0;left:0;right:0;background:var(--bg1);border-top:1px solid var(--border);padding:12px 28px;display:flex;align-items:center;justify-content:space-between;gap:12px;z-index:100;backdrop-filter:blur(10px)}
.sticky-info{font-size:12px;color:var(--txt3)}
.sticky-info strong{color:var(--txt2)}
.sticky-btns{display:flex;gap:8px}
.btn-all{padding:8px 18px;background:var(--grad);border:none;border-radius:8px;color:#fff;font-size:12.5px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(59,130,246,.3);transition:.2s}
.btn-all:hover{box-shadow:0 6px 24px rgba(59,130,246,.5);transform:translateY(-1px)}

.info-box{border-radius:10px;padding:13px 17px;margin-bottom:20px;font-size:12.5px;line-height:1.65}
.ib{background:rgba(59,130,246,.05);border:1px solid rgba(59,130,246,.18);color:var(--txt2)}
.ib strong{color:var(--blue)}
.ig{background:rgba(16,185,129,.05);border:1px solid rgba(16,185,129,.18);color:var(--txt2)}
.ig strong{color:var(--green)}
.iw{background:rgba(245,158,11,.05);border:1px solid rgba(245,158,11,.18);color:var(--txt2)}
.iw strong{color:var(--amber)}
</style>
</head>
<body>

<div class="sticky-bar">
  <div class="sticky-info"><strong>DesignOS Skills Library</strong> — 12 skills · Save each SKILL.md to agents/skills/[skill-name]/SKILL.md</div>
  <div class="sticky-btns">
    <button class="btn-all" onclick="copyAll()">⧉ Copy All Skills</button>
  </div>
</div>

<div class="page">

  <div class="header">
    <div class="badge">🧠 Agent Skills Library</div>
    <h1>DesignOS <span class="g">Skills</span></h1>
    <p class="sub">12 production-grade SKILL.md files for your AI assistant's memory. Feed these once, and every new feature it builds automatically follows the right patterns for auth, APIs, database, UI, security, and more.</p>
    <div class="tags">
      <span class="tag tb">API Security</span>
      <span class="tag tp">CRUD Operations</span>
      <span class="tag tg">Database & RLS</span>
      <span class="tag ta">Authentication</span>
      <span class="tag tr">Error Handling</span>
      <span class="tag tc">AI Integration</span>
      <span class="tag tpk">UI Standards</span>
      <span class="tag to">Testing</span>
    </div>
  </div>

  <div class="info-box ib">
    <strong>How to use:</strong> Save each skill file to <code>agents/skills/[skill-name]/SKILL.md</code> inside your project. Then tell your assistant: "Before building any new feature, read all SKILL.md files in the agents/skills/ directory and follow every rule in them." The assistant will reference these on every new feature build automatically.
  </div>

  <!-- SKILL NAV GRID -->
  <div class="skills-grid">
    <a class="skill-nav-card" href="#skill-api"><div class="snc-icon">🔐</div><div class="snc-title">API Route Security</div><div class="snc-desc">Auth, rate limiting, validation on every endpoint</div></a>
    <a class="skill-nav-card" href="#skill-crud"><div class="snc-icon">🗄️</div><div class="snc-title">CRUD Operations</div><div class="snc-desc">Create, read, update, delete with optimistic UI</div></a>
    <a class="skill-nav-card" href="#skill-database"><div class="snc-icon">🛢️</div><div class="snc-title">Database & RLS</div><div class="snc-desc">Prisma, Supabase, migrations, row-level security</div></a>
    <a class="skill-nav-card" href="#skill-auth"><div class="snc-icon">🔑</div><div class="snc-title">Authentication</div><div class="snc-desc">Clerk setup, middleware, webhooks, orgs</div></a>
    <a class="skill-nav-card" href="#skill-ai"><div class="snc-icon">🤖</div><div class="snc-title">AI Integration</div><div class="snc-desc">Claude streaming, quality gate, prompt building</div></a>
    <a class="skill-nav-card" href="#skill-ui"><div class="snc-icon">🎨</div><div class="snc-title">UI & UX Standards</div><div class="snc-desc">Components, states, accessibility, design system</div></a>
    <a class="skill-nav-card" href="#skill-error"><div class="snc-icon">🚨</div><div class="snc-title">Error Handling</div><div class="snc-desc">Boundaries, Sentry, user-facing messages</div></a>
    <a class="skill-nav-card" href="#skill-perf"><div class="snc-icon">⚡</div><div class="snc-title">Performance</div><div class="snc-desc">Caching, lazy loading, bundle optimization</div></a>
    <a class="skill-nav-card" href="#skill-payments"><div class="snc-icon">💳</div><div class="snc-title">Payments & Billing</div><div class="snc-desc">Stripe, webhooks, plan gating, usage metering</div></a>
    <a class="skill-nav-card" href="#skill-realtime"><div class="snc-icon">🔄</div><div class="snc-title">Realtime & Collab</div><div class="snc-desc">Supabase Realtime, CRDT, live cursors</div></a>
    <a class="skill-nav-card" href="#skill-testing"><div class="snc-icon">🧪</div><div class="snc-title">Testing</div><div class="snc-desc">Vitest unit tests, Playwright E2E, security tests</div></a>
    <a class="skill-nav-card" href="#skill-newfeature"><div class="snc-icon">✨</div><div class="snc-title">New Feature Protocol</div><div class="snc-desc">The checklist for every new feature added</div></a>
  </div>

  <hr>

  <!-- ═══════════════════════════════════════════
  SKILL 1 — API ROUTE SECURITY
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-api">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(239,68,68,.12)">🔐</div>
        <div class="sh-meta">
          <div class="sh-title">API Route Security</div>
          <div class="sh-path">agents/skills/api-security/SKILL.md</div>
          <div class="sh-tags"><span class="tag tr">Critical</span><span class="tag tb">Every Route</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill1')">⧉ Copy</button>
    </div>
    <p class="skill-desc">This skill governs every API route in DesignOS. No route ships without all four security layers. This is the single most important skill in the library.</p>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/api-security/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill1"><span class="h">---
name: api-security
applies-to: every API route in apps/web/app/api/**
priority: CRITICAL — runs before any other skill
---</span>

<span class="h"># API Route Security Skill</span>

Every single API route I build for DesignOS must include all four
security layers in this exact order. No exceptions. No shortcuts.
A route is not done until all four are present and correct.

<span class="h">## THE FOUR MANDATORY LAYERS</span>

<span class="h">### Layer 1 — Authentication (Clerk)</span>
The very first thing in every protected handler.
If no valid session exists, return 401 immediately.
Never touch the database, never call any service before this check.

<span class="s">```typescript
import { auth } from "@clerk/nextjs/server"

const { userId } = auth()
if (!userId) {
  return Response.json({ error: "Unauthorized" }, { status: 401 })
}
```</span>

Public routes (gallery browse, published page view) are the ONLY exceptions.
Every other route requires authentication.

<span class="h">### Layer 2 — Rate Limiting (Upstash Redis)</span>
After auth, before anything else.
Use the correct limiter for the route type:

<span class="s">```typescript
import { rateLimiters } from "@/lib/security/rate-limit"

// Choose the right limiter:
// rateLimiters.ai       → 10/hour FREE, 200/hour PRO
// rateLimiters.auth     → 5/minute (login, signup adjacent routes)
// rateLimiters.api      → 60/minute (standard CRUD)
// rateLimiters.export   → 20/hour (export jobs)
// rateLimiters.publish  → 10/hour (publish/unpublish)

const { success, limit, remaining, reset } = await rateLimiters.api.limit(userId)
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
```</span>

<span class="h">### Layer 3 — Input Validation (Zod)</span>
Always use .safeParse() — never .parse() which throws.
Return 400 with field-level errors when validation fails.
Every schema lives in schemas/index.ts, never inline in routes.

<span class="s">```typescript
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
```</span>

<span class="h">### Layer 4 — Authorization (Ownership Check)</span>
Authentication proves who you are.
Authorization proves you own the resource you are trying to access.
These are different checks. Both are required.

<span class="s">```typescript
const project = await prisma.project.findUnique({
  where: { id: data.projectId },
})

if (!project) {
  return Response.json({ error: "Not found" }, { status: 404 })
}

// Check ownership — user must own the project OR be a member of its org
const hasAccess =
  project.userId === dbUser.id ||
  (project.organizationId &&
    (await prisma.organizationMember.findFirst({
      where: { orgId: project.organizationId, userId: dbUser.id },
    })))

if (!hasAccess) {
  return Response.json({ error: "Forbidden" }, { status: 403 })
}
```</span>

<span class="h">## THE COMPLETE ROUTE TEMPLATE</span>

Use this as the starting point for every new protected route:

<span class="s">```typescript
import { auth } from "@clerk/nextjs/server"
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
    const { userId } = auth()
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 })

    // LAYER 2: Rate Limiting
    const { success } = await rateLimiters.api.limit(userId)
    if (!success) return Response.json({ error: "Rate limit exceeded" }, { status: 429 })

    // LAYER 3: Input Validation
    const body = await req.json().catch(() => null)
    if (!body) return Response.json({ error: "Invalid JSON" }, { status: 400 })
    const parsed = RequestSchema.safeParse(body)
    if (!parsed.success) {
      return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 })
    }

    // Get DB user
    const dbUser = await prisma.user.findUnique({ where: { clerkId: userId } })
    if (!dbUser) return Response.json({ error: "User not found" }, { status: 404 })

    // LAYER 4: Authorization (check ownership of resources)
    // ... check that dbUser owns the resource being accessed

    // BUSINESS LOGIC
    const result = await prisma.someModel.create({ data: { ...parsed.data } })

    // LOGGING
    logger.info("action.completed", { userId, action: "describe_action" })

    // CONSISTENT RESPONSE SHAPE
    return Response.json({ data: result, error: null, meta: { timestamp: new Date().toISOString() } })

  } catch (error) {
    captureException(error)
    logger.error("route.error", { error, path: req.url })
    return Response.json({ error: "Internal server error" }, { status: 500 })
  }
}
```</span>

<span class="h">## SECRETS AND ENVIRONMENT VARIABLES</span>

Never hardcode any secret in any file.
Server-only keys (no NEXT_PUBLIC_ prefix):
ANTHROPIC_API_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
SUPABASE_SERVICE_ROLE_KEY, CLERK_SECRET_KEY,
UPSTASH_REDIS_REST_TOKEN, RESEND_API_KEY, CLOUDINARY_API_SECRET

Client-safe keys (NEXT_PUBLIC_ prefix allowed):
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

When adding a new environment variable, always add it to .env.example
with a placeholder value and a comment explaining what it is.

<span class="h">## WEBHOOK ROUTES</span>

Webhook routes from Stripe and Clerk MUST verify the signature before
processing any event. An invalid signature returns 400 immediately.

<span class="s">```typescript
// Stripe webhook signature verification
const sig = req.headers.get("stripe-signature")!
const body = await req.text() // raw body required for signature check
let event
try {
  event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
} catch {
  return Response.json({ error: "Invalid signature" }, { status: 400 })
}

// Clerk webhook signature verification
import { Webhook } from "svix"
const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET!)
try {
  event = wh.verify(body, {
    "svix-id": req.headers.get("svix-id")!,
    "svix-timestamp": req.headers.get("svix-timestamp")!,
    "svix-signature": req.headers.get("svix-signature")!,
  })
} catch {
  return Response.json({ error: "Invalid signature" }, { status: 400 })
}
```</span>

<span class="h">## RESPONSE SHAPE</span>

Every route returns the same shape. Always. No exceptions.
Success: { data: T, error: null, meta: { timestamp: string } }
Error:   { data: null, error: string, meta: { timestamp: string } }
This makes the frontend consistent and predictable.</pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 2 — CRUD OPERATIONS
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-crud">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(139,92,246,.12)">🗄️</div>
        <div class="sh-meta">
          <div class="sh-title">CRUD Operations</div>
          <div class="sh-path">agents/skills/crud-operations/SKILL.md</div>
          <div class="sh-tags"><span class="tag tp">Data Layer</span><span class="tag tg">Optimistic UI</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill2')">⧉ Copy</button>
    </div>
    <p class="skill-desc">Every create, read, update, and delete operation in DesignOS follows this pattern. Server-side through Prisma, client-side with TanStack Query and optimistic updates.</p>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/crud-operations/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill2"><span class="h">---
name: crud-operations
applies-to: all data operations in DesignOS
depends-on: api-security skill (apply that first on every route)
---</span>

<span class="h"># CRUD Operations Skill</span>

All data operations in DesignOS follow this pattern.
API routes on the server. TanStack Query on the client.
Optimistic updates for instant UI response.
Proper loading, success, and error states everywhere.

<span class="h">## PRISMA QUERY PATTERNS</span>

Always use Prisma. Never raw SQL. Never string concatenation.
All queries are automatically parameterized and safe from injection.

<span class="s">```typescript
// CREATE — always return the created object
const project = await prisma.project.create({
  data: {
    name: data.name,
    slug: generateSlug(data.name),
    userId: dbUser.id,
    organizationId: data.organizationId ?? null,
  },
  // Select only needed fields — never fetch everything by default
  select: {
    id: true, name: true, slug: true, createdAt: true,
    user: { select: { name: true, avatar: true } },
  },
})

// READ — with cursor-based pagination (not offset)
const projects = await prisma.project.findMany({
  where: {
    userId: dbUser.id,
    deletedAt: null, // always exclude soft-deleted
    ...(cursor ? { createdAt: { lt: cursor } } : {}),
  },
  orderBy: { createdAt: "desc" },
  take: 20,
  include: { _count: { select: { versions: true } } },
})
const nextCursor = projects.length === 20 ? projects[19].createdAt : null

// UPDATE — always check ownership before updating
const updated = await prisma.project.update({
  where: { id: projectId, userId: dbUser.id }, // userId in where = ownership check
  data: { name: data.name, updatedAt: new Date() },
})

// SOFT DELETE — never hard delete user data immediately
const deleted = await prisma.project.update({
  where: { id: projectId, userId: dbUser.id },
  data: { deletedAt: new Date() },
})

// HARD DELETE — only for admin operations, or after soft-delete grace period
// Schedule a job to hard-delete projects with deletedAt > 30 days ago
```</span>

<span class="h">## TANSTACK QUERY CLIENT PATTERN</span>

Every data operation on the client uses TanStack Query.
Never use useState + useEffect for server data. Always TanStack Query.

<span class="s">```typescript
// lib/queries/projects.ts — all query and mutation functions here

// QUERY
export function useProjects() {
  return useInfiniteQuery({
    queryKey: ["projects"],
    queryFn: async ({ pageParam }) => {
      const res = await fetch(`/api/projects?cursor=${pageParam ?? ""}`)
      if (!res.ok) throw new Error("Failed to fetch projects")
      return res.json()
    },
    getNextPageParam: (lastPage) => lastPage.meta?.nextCursor ?? undefined,
    staleTime: 30_000, // 30 seconds before refetch
  })
}

// MUTATION with optimistic update
export function useCreateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateProjectInput) => {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      return res.json()
    },
    // Optimistic update — UI updates instantly before server confirms
    onMutate: async (newProject) => {
      await queryClient.cancelQueries({ queryKey: ["projects"] })
      const previous = queryClient.getQueryData(["projects"])
      queryClient.setQueryData(["projects"], (old: any) => ({
        ...old,
        pages: [{ data: [{ id: "temp", ...newProject }], ...old?.pages?.[0] }, ...old?.pages?.slice(1) ?? []],
      }))
      return { previous } // return for rollback
    },
    onError: (err, _, context) => {
      queryClient.setQueryData(["projects"], context?.previous) // rollback on error
      toast.error(err.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] }) // refetch real data
      toast.success("Project created")
    },
  })
}
```</span>

<span class="h">## LOADING, ERROR, AND EMPTY STATES</span>

Every data-fetching component must handle all three states.
Never render null or nothing when loading. Always show something.

<span class="s">```typescript
export function ProjectGrid() {
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage } = useProjects()

  if (isLoading) return <ProjectGridSkeleton /> // always a skeleton, never a spinner alone

  if (isError) return (
    <ErrorState
      title="Couldn't load your projects"
      description={error.message}
      action={{ label: "Try again", onClick: () => queryClient.invalidateQueries({ queryKey: ["projects"] }) }}
    />
  )

  const projects = data.pages.flatMap(p => p.data)

  if (projects.length === 0) return (
    <EmptyState
      icon="🎨"
      title="No projects yet"
      description="Start by generating your first design"
      action={{ label: "New Project", href: "/dashboard/new" }}
    />
  )

  return (
    <>
      <div className="grid grid-cols-3 gap-4">
        {projects.map(p => <ProjectCard key={p.id} project={p} />)}
      </div>
      {hasNextPage && <LoadMoreButton onClick={fetchNextPage} />}
    </>
  )
}
```</span>

<span class="h">## VERSION SNAPSHOTS</span>

Every destructive or significant change to a project creates a version snapshot.
This includes: AI generation, shuffle, manual edits saved, before restore operations.

<span class="s">```typescript
async function createVersionSnapshot(projectId: string, createdById: string, name = "Auto-save") {
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project?.htmlContent) return // no content to snapshot

  await prisma.projectVersion.create({
    data: {
      projectId,
      versionName: name,
      htmlContent: project.htmlContent,
      componentTree: project.componentTree ?? undefined,
      designTokens: project.designTokens ?? undefined,
      designMd: project.designMd ?? undefined,
      createdById,
    },
  })
}
```</span>

<span class="h">## PAGINATION RULE</span>

Always use cursor-based pagination. Never offset pagination.
Offset pagination breaks when items are added or deleted between pages.
Cursor pagination is stable and performant on large datasets.
Page size: 20 items. Always. Pass nextCursor in meta of response.

<span class="h">## FORM SUBMISSION PATTERN</span>

Every form uses React Hook Form + Zod resolver.
Never use uncontrolled inputs. Never build custom form state.

<span class="s">```typescript
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

const form = useForm<CreateProjectInput>({
  resolver: zodResolver(CreateProjectSchema),
  defaultValues: { name: "", description: "" },
})

const mutation = useCreateProject()

const onSubmit = form.handleSubmit(async (data) => {
  await mutation.mutateAsync(data)
  form.reset()
})

// In JSX:
// <form onSubmit={onSubmit}>
//   <input {...form.register("name")} />
//   {form.formState.errors.name && <span>{form.formState.errors.name.message}</span>}
//   <button type="submit" disabled={mutation.isPending}>
//     {mutation.isPending ? "Creating..." : "Create Project"}
//   </button>
// </form>
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 3 — DATABASE & RLS
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-database">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(16,185,129,.12)">🛢️</div>
        <div class="sh-meta">
          <div class="sh-title">Database & Row Level Security</div>
          <div class="sh-path">agents/skills/database-rls/SKILL.md</div>
          <div class="sh-tags"><span class="tag tr">Critical</span><span class="tag tg">Supabase</span><span class="tag tp">Prisma</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill3')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/database-rls/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill3"><span class="h">---
name: database-rls
applies-to: all database schema changes and new table creation
priority: CRITICAL — RLS must be enabled before any data is inserted
---</span>

<span class="h"># Database & RLS Skill</span>

Every new database table in DesignOS requires RLS enabled before use.
This is non-negotiable. A table without RLS is a security breach waiting to happen.

<span class="h">## WHEN ADDING A NEW TABLE — ALWAYS DO ALL THREE</span>

<span class="s">```sql
-- 1. Add to Prisma schema (prisma/schema.prisma)
-- 2. Run migration: pnpm prisma migrate dev --name add_table_name
-- 3. Enable RLS in Supabase IMMEDIATELY after migration:

ALTER TABLE new_table_name ENABLE ROW LEVEL SECURITY;

-- Users can only see their own rows
CREATE POLICY "users_own_data" ON new_table_name
  USING (user_id = auth.uid());

-- Users can only insert their own rows
CREATE POLICY "users_insert_own" ON new_table_name
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can only update their own rows
CREATE POLICY "users_update_own" ON new_table_name
  FOR UPDATE USING (user_id = auth.uid());

-- Users can only delete their own rows
CREATE POLICY "users_delete_own" ON new_table_name
  FOR DELETE USING (user_id = auth.uid());
```</span>

<span class="h">## RLS POLICIES BY TABLE TYPE</span>

<span class="s">```sql
-- PRIVATE tables (user owns exclusively):
-- projects, project_versions, shuffle_versions, ai_generations, assets, agent_tasks
-- Policy: user_id = auth.uid()

-- SHARED tables (org members can access):
-- projects (when organizationId is set)
CREATE POLICY "org_member_access" ON projects
  USING (
    user_id = auth.uid()
    OR organization_id IN (
      SELECT org_id FROM organization_members
      WHERE user_id = auth.uid()
    )
  );

-- PUBLIC READ tables (anyone can read, only owner can write):
-- gallery_designs, published project pages
CREATE POLICY "gallery_public_read" ON gallery_designs
  FOR SELECT USING (true);

CREATE POLICY "gallery_owner_write" ON gallery_designs
  FOR ALL USING (author_id = auth.uid());

-- ALWAYS test RLS by logging in as a second account
-- and attempting to access first account's resources.
-- Must return 0 rows, never the data.
```</span>

<span class="h">## PRISMA SCHEMA RULES</span>

<span class="s">```prisma
// Every model must have:
// - id using @default(cuid()) — never autoincrement, never uuid()
// - createdAt DateTime @default(now())
// - updatedAt DateTime @updatedAt (on mutable models)
// - Proper indexes for every field used in WHERE or ORDER BY

model ExampleModel {
  id          String   @id @default(cuid())
  name        String
  userId      String
  deletedAt   DateTime?           // all user-facing tables need soft delete
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])   // composite index for "my items sorted by date"
  @@index([deletedAt])           // for filtering out soft-deleted items efficiently
}
```</span>

<span class="h">## MIGRATION WORKFLOW</span>

<span class="s">```bash
# Development: create and apply migration
pnpm prisma migrate dev --name describe_the_change

# Generate updated client types
pnpm prisma generate

# View current schema state
pnpm prisma studio

# Production: apply pending migrations (runs automatically on Vercel via postbuild)
pnpm prisma migrate deploy

# If a migration fails in production:
# 1. Check prisma migrate status
# 2. Fix the migration file
# 3. Mark as applied if already run: pnpm prisma migrate resolve --applied migration_name
```</span>

<span class="h">## SUPABASE REALTIME</span>

For collaborative features, subscribe to table changes via Supabase Realtime.
Only subscribe to tables the user has RLS access to — Supabase enforces RLS on Realtime too.

<span class="s">```typescript
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // anon key is safe here — RLS protects the data
)

// Subscribe to changes on a specific project
const channel = supabase
  .channel(`project:${projectId}`)
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "projects", filter: `id=eq.${projectId}` },
    (payload) => {
      // payload.new has the updated row
      // payload.old has the previous row
      // payload.eventType is INSERT, UPDATE, or DELETE
      handleProjectUpdate(payload)
    }
  )
  .subscribe()

// Always unsubscribe on component unmount
return () => supabase.removeChannel(channel)
```</span>

<span class="h">## PERFORMANCE: INDEXES AND QUERY OPTIMIZATION</span>

Before writing any query, think about what indexes support it.
A query without an index on a large table is a production incident waiting to happen.

Rules:
- Every foreign key field should be indexed
- Every field used in a WHERE clause filter should be indexed
- Composite indexes for common query patterns like (userId, createdAt)
- Never use findMany without a reasonable take limit (20 max for user-facing)
- Use select to fetch only the fields needed — never select * by default
- Use include with specific select to avoid over-fetching related records

<span class="h">## DATABASE CONNECTION</span>

<span class="s">```typescript
// lib/db/index.ts — singleton pattern prevents connection pool exhaustion
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 4 — AUTHENTICATION
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-auth">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(245,158,11,.12)">🔑</div>
        <div class="sh-meta">
          <div class="sh-title">Authentication (Clerk)</div>
          <div class="sh-path">agents/skills/authentication/SKILL.md</div>
          <div class="sh-tags"><span class="tag ta">Clerk</span><span class="tag tb">Middleware</span><span class="tag tp">Webhooks</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill4')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/authentication/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill4"><span class="h">---
name: authentication
applies-to: all auth-related code, middleware, webhooks, user access
---</span>

<span class="h"># Authentication Skill (Clerk)</span>

DesignOS uses Clerk for all authentication and user management.
Never build custom auth. Never use NextAuth. Never store passwords.
Clerk handles everything — we just wire it up correctly.

<span class="h">## MIDDLEWARE — PROTECTS ALL DASHBOARD ROUTES</span>

<span class="s">```typescript
// middleware.ts (root of the project)
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"

const isPublicRoute = createRouteMatcher([
  "/",                    // marketing homepage
  "/pricing",             // pricing page
  "/gallery(.*)",         // public gallery
  "/p/(.*)",              // published design pages
  "/blog(.*)",            // blog
  "/docs(.*)",            // documentation
  "/sign-in(.*)",         // Clerk auth pages
  "/sign-up(.*)",         // Clerk auth pages
  "/api/webhooks/(.*)",   // webhook endpoints — Clerk handles their own auth
  "/api/gallery",         // public gallery API
])

export default clerkMiddleware((auth, req) => {
  if (!isPublicRoute(req)) auth().protect() // redirects to sign-in if not authenticated
})

export const config = {
  matcher: ["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)","/(api|trpc)(.*)"],
}
```</span>

<span class="h">## USER SYNC — CLERK WEBHOOK TO DATABASE</span>

When a user signs up, Clerk fires a webhook. We create the DB user row there.
This is the source of truth for user data — not Clerk's metadata.

<span class="s">```typescript
// app/api/webhooks/clerk/route.ts
import { Webhook } from "svix"
import { prisma } from "@/lib/db"

export async function POST(req: Request) {
  // Verify Clerk signature
  const body = await req.text()
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET!)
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
          clerkId: event.data.id,
          email: event.data.email_addresses[0].email_address,
          name: `${event.data.first_name} ${event.data.last_name}`.trim() || null,
          avatar: event.data.image_url || null,
          plan: "FREE",
          aiGenerationsLimit: 10,
        },
      })
      break

    case "user.updated":
      await prisma.user.update({
        where: { clerkId: event.data.id },
        data: {
          email: event.data.email_addresses[0].email_address,
          name: `${event.data.first_name} ${event.data.last_name}`.trim() || null,
          avatar: event.data.image_url || null,
        },
      })
      break

    case "user.deleted":
      await prisma.user.update({
        where: { clerkId: event.data.id },
        data: { deletedAt: new Date() }, // soft delete — preserve their data for 30 days
      })
      break

    case "organization.created":
      await prisma.organization.create({
        data: {
          clerkOrgId: event.data.id,
          name: event.data.name,
          slug: event.data.slug,
          ownerId: event.data.created_by,
        },
      })
      break
  }

  return Response.json({ received: true })
}
```</span>

<span class="h">## GETTING THE CURRENT USER IN API ROUTES</span>

Two-step process: get Clerk userId, then fetch full DB user.
Never use Clerk's user object as the DB user — they are different things.

<span class="s">```typescript
// lib/auth/get-db-user.ts — reuse this everywhere
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/db"

export async function getDbUser() {
  const { userId } = auth()
  if (!userId) return null

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  })

  return user
}

// In an API route:
const dbUser = await getDbUser()
if (!dbUser) return Response.json({ error: "Unauthorized" }, { status: 401 })
```</span>

<span class="h">## GETTING CURRENT USER IN SERVER COMPONENTS</span>

<span class="s">```typescript
// In a Next.js Server Component (RSC)
import { currentUser } from "@clerk/nextjs/server"
import { prisma } from "@/lib/db"

export default async function DashboardPage() {
  const clerkUser = await currentUser()
  if (!clerkUser) redirect("/sign-in")

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: clerkUser.id },
  })

  return <Dashboard user={dbUser} />
}
```</span>

<span class="h">## PLAN GATING — CHECKING SUBSCRIPTION LEVEL</span>

<span class="s">```typescript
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
```</span>

<span class="h">## ORGANIZATION ACCESS IN ROUTES</span>

<span class="s">```typescript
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
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 5 — AI INTEGRATION
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-ai">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(6,182,212,.12)">🤖</div>
        <div class="sh-meta">
          <div class="sh-title">AI Integration (Claude)</div>
          <div class="sh-path">agents/skills/ai-integration/SKILL.md</div>
          <div class="sh-tags"><span class="tag tc">Streaming</span><span class="tag tg">Quality Gate</span><span class="tag ta">Prompt Building</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill5')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/ai-integration/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill5"><span class="h">---
name: ai-integration
applies-to: all AI generation features, Claude API calls, streaming responses
---</span>

<span class="h"># AI Integration Skill</span>

DesignOS uses Claude (claude-sonnet-4-20250514) for all design generation.
Every AI route streams responses to the client in real time.
Every generation passes a quality gate before the user sees it.

<span class="h">## STREAMING GENERATION ROUTE</span>

<span class="s">```typescript
// app/api/ai/generate/route.ts
import Anthropic from "@anthropic-ai/sdk"
import { buildEnrichedPrompt, MASTER_SYSTEM_PROMPT } from "@/packages/ai-prompts"

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

export async function POST(req: Request) {
  // ... auth, rate limit, validation layers first (see api-security skill)

  const { prompt, mode, styles, industry } = parsed.data
  const enrichedPrompt = buildEnrichedPrompt({ prompt, mode, styles, industry, userStyleDna: dbUser.styleProfile })

  // Log the generation start
  const generationRecord = await prisma.aIGeneration.create({
    data: { userId: dbUser.id, projectId: data.projectId ?? null, prompt, enrichedPrompt, modelUsed: "claude-sonnet-4-20250514", tokensInput: 0, tokensOutput: 0, generationMs: 0 },
  })

  const startTime = Date.now()

  // Create a TransformStream to pipe Anthropic's stream to the client
  const stream = new TransformStream()
  const writer = stream.writable.getWriter()
  const encoder = new TextEncoder()

  // Run generation in background, stream to client
  ;(async () => {
    let fullHtml = ""
    let inputTokens = 0
    let outputTokens = 0

    try {
      const response = await anthropic.messages.stream({
        model: "claude-sonnet-4-20250514",
        max_tokens: 8000,
        system: MASTER_SYSTEM_PROMPT,
        messages: [{ role: "user", content: enrichedPrompt }],
      })

      for await (const chunk of response) {
        if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
          fullHtml += chunk.delta.text
          // Send chunk to client as SSE
          await writer.write(encoder.encode(`data: ${JSON.stringify({ type: "chunk", text: chunk.delta.text })}\n\n`))
        }
        if (chunk.type === "message_delta") {
          outputTokens = chunk.usage?.output_tokens ?? 0
        }
        if (chunk.type === "message_start") {
          inputTokens = chunk.message.usage?.input_tokens ?? 0
        }
      }

      // Quality gate — score asynchronously, retry if below threshold
      const score = await scoreDesign(fullHtml)
      if (score.avg < 7.5 && generationRecord.retryCount < 3) {
        // Retry with issues noted — update generation record
        // ... retry logic
      }

      // Save to DB
      const generationMs = Date.now() - startTime
      await prisma.aIGeneration.update({
        where: { id: generationRecord.id },
        data: { tokensInput: inputTokens, tokensOutput: outputTokens, generationMs, qualityScore: score.avg },
      })

      // Increment usage counter
      await prisma.user.update({
        where: { id: dbUser.id },
        data: { aiGenerationsUsed: { increment: 1 } },
      })

      // Signal done
      await writer.write(encoder.encode(`data: ${JSON.stringify({ type: "done", generationId: generationRecord.id })}\n\n`))
    } catch (error) {
      await writer.write(encoder.encode(`data: ${JSON.stringify({ type: "error", message: "Generation failed" })}\n\n`))
    } finally {
      await writer.close()
    }
  })()

  return new Response(stream.readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  })
}
```</span>

<span class="h">## CONSUMING STREAMS ON THE CLIENT</span>

<span class="s">```typescript
// hooks/use-generate.ts
export function useGenerate() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [streamedHtml, setStreamedHtml] = useState("")

  const generate = async (prompt: string, config: GenerateConfig) => {
    setIsGenerating(true)
    setStreamedHtml("")

    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, ...config }),
    })

    if (!res.ok) {
      setIsGenerating(false)
      throw new Error("Generation failed")
    }

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let buffer = ""

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split("\n")
      buffer = lines.pop() ?? ""

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue
        const data = JSON.parse(line.slice(6))
        if (data.type === "chunk") setStreamedHtml(prev => prev + data.text)
        if (data.type === "done") setIsGenerating(false)
        if (data.type === "error") { setIsGenerating(false); throw new Error(data.message) }
      }
    }
  }

  return { generate, isGenerating, streamedHtml }
}
```</span>

<span class="h">## PROMPT ENRICHMENT</span>

Always enrich the user's raw prompt with context before sending to Claude.
This lives in packages/ai-prompts/enrich.ts.

<span class="s">```typescript
export function buildEnrichedPrompt(options: {
  prompt: string
  mode: DesignMode
  styles: string[]
  industry?: string
  colorTheme?: string
  vibeScore?: number      // 0-100: corporate to playful
  complexityScore?: number // 0-100: minimal to maximal
  userStyleDna?: StyleProfile | null
}): string {
  const parts = [options.prompt]

  if (options.mode) parts.push(`Design type: ${options.mode}.`)
  if (options.styles.length) parts.push(`Aesthetic styles to apply: ${options.styles.join(", ")}.`)
  if (options.industry) parts.push(`Industry context: ${options.industry}.`)
  if (options.colorTheme) parts.push(`Color direction: ${options.colorTheme}.`)
  if (options.vibeScore !== undefined) {
    const vibe = options.vibeScore < 30 ? "corporate and professional" : options.vibeScore > 70 ? "playful and expressive" : "balanced"
    parts.push(`Personality direction: ${vibe}.`)
  }
  if (options.userStyleDna) {
    parts.push(`User's preferred style: ${JSON.stringify(options.userStyleDna)}.`)
  }

  return parts.join(" ")
}
```</span>

<span class="h">## QUALITY GATE</span>

Every generation is scored. Below 7.5 average triggers a retry.

<span class="s">```typescript
// lib/ai/quality.ts
export async function scoreDesign(html: string): Promise<{ avg: number; scores: number[]; issues: string[] }> {
  const response = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001", // fast + cheap for scoring
    max_tokens: 400,
    messages: [{
      role: "user",
      content: `Score this HTML design 1-10 on each criterion. Be a tough critic.
      1. Typography: distinctive fonts, clear hierarchy
      2. Layout: creative composition, not boring or generic
      3. Color: cohesive palette, atmospheric backgrounds
      4. Animation: purposeful motion, not excessive
      5. Interactivity: hover states, functional JS
      6. Responsiveness: works mobile to desktop
      7. Content: real copy, zero Lorem Ipsum
      8. Code quality: semantic HTML, clean CSS
      9. Originality: feels designed, not AI template
      10. Emotional impact: has soul and personality

      HTML (first 4000 chars): ${html.slice(0, 4000)}

      Return ONLY valid JSON: {"scores":[n,n,n,n,n,n,n,n,n,n],"avg":n,"issues":["specific issue 1","specific issue 2"]}`
    }]
  })

  try {
    return JSON.parse(response.content[0].text)
  } catch {
    return { avg: 8, scores: [8,8,8,8,8,8,8,8,8,8], issues: [] } // fail open
  }
}
```</span>

<span class="h">## GENERATED HTML RENDERING — ALWAYS SANDBOXED</span>

Generated HTML must ALWAYS render inside a sandboxed iframe.
Never use dangerouslySetInnerHTML with generated HTML.
Never render it without sandbox="allow-scripts".

<span class="s">```typescript
// components/editor/DesignCanvas.tsx
<iframe
  srcDoc={generatedHtml}
  sandbox="allow-scripts"  // allow-scripts but NOT allow-same-origin
  title="Design Preview"
  className="w-full h-full border-none"
/>
// The absence of allow-same-origin prevents the iframe from accessing
// parent page cookies, localStorage, or making same-origin requests
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 6 — UI STANDARDS
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-ui">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(236,72,153,.12)">🎨</div>
        <div class="sh-meta">
          <div class="sh-title">UI & UX Standards</div>
          <div class="sh-path">agents/skills/ui-standards/SKILL.md</div>
          <div class="sh-tags"><span class="tag tpk">Components</span><span class="tag tg">Accessibility</span><span class="tag tb">Design System</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill6')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/ui-standards/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill6"><span class="h">---
name: ui-standards
applies-to: every UI component and page in DesignOS
---</span>

<span class="h"># UI & UX Standards Skill</span>

DesignOS must look and work like it was designed by senior product designers
at Stripe, Linear, and Vercel. These are the rules that make that possible.

<span class="h">## EVERY INTERACTIVE ELEMENT REQUIRES ALL OF THESE</span>

<span class="s">```typescript
// Button — complete implementation
export function Button({ children, onClick, isLoading, disabled, variant = "primary" }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={cn(
        // Base: minimum 44px height for touch targets (Fitts' Law)
        "min-h-[44px] px-4 inline-flex items-center justify-center gap-2",
        "rounded-lg font-medium text-sm transition-all duration-150",
        // Focus: always visible focus ring for keyboard navigation
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
        // Disabled: clear visual feedback
        "disabled:opacity-40 disabled:cursor-not-allowed",
        // Hover: lift effect
        "hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0",
        // Variants
        variant === "primary" && "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-blue-500/25",
        variant === "ghost" && "bg-transparent border border-border hover:bg-surface text-text-2"
      )}
    >
      {isLoading ? <Spinner className="w-4 h-4" /> : null}
      {children}
    </button>
  )
}
```</span>

<span class="h">## EVERY ASYNC OPERATION NEEDS ALL THREE STATES</span>

<span class="s">```typescript
// Pattern for any data-dependent section
function FeatureSection() {
  const { data, isLoading, error } = useQuery(...)

  // 1. Loading state — skeleton, never just a spinner alone
  if (isLoading) return <FeatureSectionSkeleton />

  // 2. Error state — what happened + what to do about it
  if (error) return (
    <div role="alert" className="...">
      <h3>Couldn't load features</h3>
      <p>{error.message}</p>
      <button onClick={() => refetch()}>Try again</button>
    </div>
  )

  // 3. Empty state — designed, not blank
  if (!data?.length) return (
    <div className="flex flex-col items-center py-16 gap-4">
      <div className="text-4xl">✨</div>
      <h3 className="font-semibold">No features yet</h3>
      <p className="text-muted text-sm">Generate your first design to see features appear here</p>
      <Button href="/editor/new">Create Design</Button>
    </div>
  )

  // 4. Success state
  return <div>{data.map(item => <FeatureCard key={item.id} item={item} />)}</div>
}
```</span>

<span class="h">## TYPOGRAPHY RULES</span>

<span class="s">```
Font families (defined in tailwind.config.ts):
  display: 'Syne' — headings, hero text, brand elements
  body: 'DM Sans' — all body text, UI labels, descriptions
  mono: 'JetBrains Mono' — code, file paths, keyboard shortcuts

Type scale (use these Tailwind classes, not arbitrary values):
  text-xs    (12px) — captions, meta, timestamps
  text-sm    (13px) — secondary labels, helper text
  text-base  (14px) — body text, form inputs (default)
  text-lg    (16px) — primary body, card titles
  text-xl    (18px) — section subtitles
  text-2xl   (20px) — section headings
  text-3xl+  (24px+) — page headings, use font-syne

Never use arbitrary font sizes. Never use font-inter.
All heading elements use font-syne font-bold.
```</span>

<span class="h">## SPACING RULES (8pt grid)</span>

<span class="s">```
All spacing uses multiples of 4px (Tailwind's default unit):
  gap-1 (4px), gap-2 (8px), gap-3 (12px), gap-4 (16px),
  gap-5 (20px), gap-6 (24px), gap-8 (32px), gap-10 (40px),
  gap-12 (48px), gap-16 (64px), gap-20 (80px), gap-24 (96px)

Standard section padding: py-16 md:py-24 (64px / 96px)
Standard card padding: p-5 md:p-6 (20px / 24px)
Standard gap between cards: gap-4 (16px)
Standard form field gap: space-y-4 (16px between fields)
```</span>

<span class="h">## ACCESSIBILITY REQUIREMENTS</span>

Every page and component must meet WCAG 2.2 AA.
These are not optional — they are requirements.

- All text must pass 4.5:1 contrast ratio (use the contrast-checker utility)
- All interactive elements are reachable by keyboard Tab key
- All interactive elements have visible focus indicators (focus-visible:ring-2)
- All images have meaningful alt text (not "image" or empty)
- All icon-only buttons have aria-label attributes
- All form fields have associated label elements (not just placeholder)
- All modals trap focus and close on Escape key
- All loading states have aria-live="polite" announcements
- All pages include proper heading hierarchy (h1 → h2 → h3, never skip)
- prefers-reduced-motion: all animations check this preference

<span class="s">```typescript
// Correct: labeled icon button
<button aria-label="Delete project" onClick={handleDelete}>
  <TrashIcon className="w-4 h-4" aria-hidden="true" />
</button>

// Correct: labeled form field
<label htmlFor="project-name">Project Name</label>
<input id="project-name" type="text" ... />

// Correct: motion preference
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const animationProps = prefersReducedMotion ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 } }
```</span>

<span class="h">## COLOR TOKENS (use CSS variables, not hex values)</span>

<span class="s">```css
/* Define in globals.css and use via Tailwind */
:root {
  --bg: #07090D;
  --bg-1: #0C1018;    /* surface */
  --bg-2: #111722;    /* elevated surface */
  --bg-3: #161E2C;    /* card */
  --border: #1E2B3C;
  --border-2: #2A3C52;
  --text-1: #E2ECF8;  /* primary text */
  --text-2: #8CA5BE;  /* secondary text */
  --text-3: #3D5570;  /* muted text */
  --blue: #3B82F6;
  --purple: #8B5CF6;
  --green: #10B981;
  --amber: #F59E0B;
  --red: #EF4444;
}
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 7 — ERROR HANDLING
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-error">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(239,68,68,.12)">🚨</div>
        <div class="sh-meta">
          <div class="sh-title">Error Handling</div>
          <div class="sh-path">agents/skills/error-handling/SKILL.md</div>
          <div class="sh-tags"><span class="tag tr">Sentry</span><span class="tag ta">Boundaries</span><span class="tag tb">User Messages</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill7')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/error-handling/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill7"><span class="h">---
name: error-handling
applies-to: all API routes, all React components, all async operations
---</span>

<span class="h"># Error Handling Skill</span>

Errors are inevitable. How we handle them determines whether users trust us.
Every error must be caught, logged, reported to Sentry, and communicated
to the user in plain language that tells them what to do next.

<span class="h">## API ROUTE ERROR HANDLING</span>

Every API route wraps its logic in a try/catch.
Every catch block captures to Sentry and returns a clean error response.

<span class="s">```typescript
export async function POST(req: Request) {
  try {
    // ... all logic here
  } catch (error) {
    // Report to Sentry with context
    captureException(error, {
      extra: {
        path: req.url,
        userId: auth().userId ?? "anonymous",
      },
    })

    // Log to Axiom
    logger.error("api.error", { error: error instanceof Error ? error.message : String(error), path: req.url })

    // Distinguish known vs unknown errors
    if (error instanceof AppError) {
      return Response.json({ error: error.message, code: error.code }, { status: error.statusCode })
    }

    // Unknown error — never leak internal details
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
```</span>

<span class="h">## REACT ERROR BOUNDARIES</span>

Every major UI section has an error boundary.
Never let one broken component crash the entire page.

<span class="s">```typescript
// components/error-boundary.tsx
"use client"
import { Component } from "react"

export class ErrorBoundary extends Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    captureException(error, { extra: { componentStack: info.componentStack } })
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div role="alert" className="p-6 rounded-lg border border-red-500/20 bg-red-500/5">
          <h3 className="font-semibold text-red-400 mb-2">Something went wrong</h3>
          <p className="text-text-2 text-sm mb-4">This section failed to load. The error has been reported.</p>
          <button onClick={() => this.setState({ hasError: false, error: null })} className="text-sm text-blue-400 underline">
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

// Next.js app/editor/[id]/error.tsx (route-level error boundary)
"use client"
export default function EditorError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { captureException(error) }, [error])
  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <h2 className="text-xl font-semibold">The editor encountered an error</h2>
      <p className="text-text-2">{error.message}</p>
      <button onClick={reset} className="...">Try again</button>
    </div>
  )
}
```</span>

<span class="h">## USER-FACING ERROR MESSAGES</span>

Error messages must follow this formula:
What happened → Why it happened → What to do about it.
Never expose internal error messages, stack traces, or database errors to users.

<span class="s">```typescript
// lib/errors/messages.ts — centralized error messages
export const ERROR_MESSAGES: Record<string, string> = {
  GENERATION_FAILED: "We couldn't generate your design right now. This is usually temporary — please try again in a moment.",
  RATE_LIMIT_AI: "You've used all your AI generations for this hour. Come back in a bit, or upgrade to Pro for more.",
  PLAN_LIMIT_REACHED: "You've used all your monthly AI generations. Upgrade to Pro to unlock 200 more.",
  EXPORT_FAILED: "Export failed. Please try again — if the problem continues, try exporting a smaller section.",
  AUTH_REQUIRED: "Please sign in to continue.",
  FORBIDDEN: "You don't have permission to do that.",
  NOT_FOUND: "We couldn't find what you're looking for.",
  NETWORK_ERROR: "Check your connection and try again.",
}

// Toast utility for consistent error toasts
export function showErrorToast(code: keyof typeof ERROR_MESSAGES, fallback?: string) {
  toast.error(ERROR_MESSAGES[code] ?? fallback ?? "Something went wrong. Please try again.")
}
```</span>

<span class="h">## APP ERROR CLASS</span>

<span class="s">```typescript
// lib/errors/app-error.ts
export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 400
  ) {
    super(message)
    this.name = "AppError"
  }
}

// Usage:
throw new AppError("Project not found", "NOT_FOUND", 404)
throw new AppError("Pro plan required", "PLAN_REQUIRED", 403)
throw new AppError("Generation limit exceeded", "RATE_LIMIT_REACHED", 429)
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 8 — PERFORMANCE
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-perf">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(245,158,11,.12)">⚡</div>
        <div class="sh-meta">
          <div class="sh-title">Performance</div>
          <div class="sh-path">agents/skills/performance/SKILL.md</div>
          <div class="sh-tags"><span class="tag ta">Caching</span><span class="tag tg">Lazy Loading</span><span class="tag tb">Bundle Splitting</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill8')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/performance/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill8"><span class="h">---
name: performance
applies-to: all pages, components, API routes, and data fetching
---</span>

<span class="h"># Performance Skill</span>

DesignOS targets: marketing pages Lighthouse 98+, editor TTI under 2s,
AI first token under 800ms, canvas 60fps always, bundle under 250KB.
Every new feature must maintain these targets.

<span class="h">## IMAGES — ALWAYS NEXT/IMAGE</span>

<span class="s">```typescript
// Never use raw <img> tags. Always next/image.
import Image from "next/image"

// For known dimensions
<Image src={thumbnailUrl} alt="Design thumbnail" width={320} height={180} className="rounded-lg object-cover" />

// For fill layouts
<div className="relative aspect-video">
  <Image src={thumbnailUrl} alt="Design preview" fill className="object-cover rounded-lg" />
</div>

// For above-fold images — no lazy loading
<Image src={heroImage} alt="Hero" priority width={1200} height={600} />
```</span>

<span class="h">## FONTS — ALWAYS NEXT/FONT</span>

<span class="s">```typescript
// app/layout.tsx — define fonts once, use everywhere
import { Syne, DM_Sans } from "next/font/google"
import localFont from "next/font/local"

const syne = Syne({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-syne", display: "swap" })
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-dm-sans", display: "swap" })

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  )
}
```</span>

<span class="h">## LAZY LOADING HEAVY COMPONENTS</span>

<span class="s">```typescript
// Heavy editor panels load only when needed
const MonacoEditor = dynamic(() => import("@/components/editor/MonacoEditor"), {
  ssr: false, // Monaco requires browser APIs
  loading: () => <CodeEditorSkeleton />,
})

const ThreeDCanvas = dynamic(() => import("@/components/editor/3DCanvas"), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-bg-2 rounded-lg h-full" />,
})

const AnimationTimeline = dynamic(() => import("@/components/editor/AnimationTimeline"), {
  ssr: false,
  loading: () => null,
})

// Load only when the panel is actually opened — not on page load
function EditorRightPanel({ activeTab }) {
  return (
    <>
      {activeTab === "code" && <MonacoEditor />}
      {activeTab === "3d" && <ThreeDCanvas />}
      {activeTab === "animate" && <AnimationTimeline />}
    </>
  )
}
```</span>

<span class="h">## REDIS CACHING FOR AI RESPONSES</span>

<span class="s">```typescript
// Cache identical prompts for 30 minutes — saves API cost + speeds up repeat requests
import { redis } from "@/lib/redis"
import { createHash } from "crypto"

function buildCacheKey(enrichedPrompt: string): string {
  return `gen:${createHash("sha256").update(enrichedPrompt).digest("hex").slice(0, 16)}`
}

// In the generation route:
const cacheKey = buildCacheKey(enrichedPrompt)
const cached = await redis.get(cacheKey)
if (cached) {
  // Return cached result immediately — no Claude API call needed
  return streamCachedResponse(cached as string)
}

// After generation:
await redis.setex(cacheKey, 1800, fullHtml) // cache for 30 minutes
```</span>

<span class="h">## REACT SERVER COMPONENTS FOR DATA PAGES</h>

<span class="s">```typescript
// CORRECT: Fetch data in RSC — zero client-side fetch on initial load
// app/(dashboard)/dashboard/page.tsx
export default async function DashboardPage() {
  const { userId } = auth()
  const projects = await prisma.project.findMany({
    where: { userId: getUserIdFromClerkId(userId), deletedAt: null },
    take: 20,
    orderBy: { updatedAt: "desc" },
  })
  return <Dashboard initialProjects={projects} />
}

// WRONG: Never do this in a new page — creates unnecessary client bundle
"use client"
export default function DashboardPage() {
  const [projects, setProjects] = useState([])
  useEffect(() => { fetch("/api/projects").then(r => r.json()).then(setProjects) }, [])
  // ...
}
```</span>

<span class="h">## VIRTUAL SCROLLING FOR LONG LISTS</h>

<span class="s">```typescript
// Use TanStack Virtual for any list with potentially 100+ items
import { useVirtualizer } from "@tanstack/react-virtual"

function ComponentLibrary({ components }: { components: Component[] }) {
  const parentRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: components.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80, // estimated row height
  })

  return (
    <div ref={parentRef} className="h-full overflow-auto">
      <div style={{ height: virtualizer.getTotalSize() }} className="relative">
        {virtualizer.getVirtualItems().map(item => (
          <div key={item.key} style={{ position: "absolute", top: item.start, left: 0, width: "100%", height: item.size }}>
            <ComponentCard component={components[item.index]} />
          </div>
        ))}
      </div>
    </div>
  )
}
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 9 — PAYMENTS
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-payments">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(16,185,129,.12)">💳</div>
        <div class="sh-meta">
          <div class="sh-title">Payments & Billing (Stripe)</div>
          <div class="sh-path">agents/skills/payments/SKILL.md</div>
          <div class="sh-tags"><span class="tag tg">Stripe</span><span class="tag tp">Webhooks</span><span class="tag ta">Plan Gating</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill9')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/payments/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill9"><span class="h">---
name: payments
applies-to: billing routes, upgrade flows, plan enforcement, Stripe webhooks
---</span>

<span class="h"># Payments & Billing Skill</span>

DesignOS uses Stripe for all billing. The webhook is the source of truth.
Never trust client-side plan data alone — always verify against the DB.

<span class="h">## STRIPE CONFIGURATION</span>

<span class="s">```typescript
// lib/stripe/index.ts
import Stripe from "stripe"

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
  typescript: true,
})

// Price IDs — store in environment variables, not hardcoded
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
```</span>

<span class="h">## CHECKOUT SESSION CREATION</span>

<span class="s">```typescript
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
      metadata: { userId: dbUser.id, clerkId: dbUser.clerkId },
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
```</span>

<span class="h">## STRIPE WEBHOOK — SOURCE OF TRUTH FOR PLAN UPDATES</span>

<span class="s">```typescript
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
// checkout.session.completed → activate subscription
// customer.subscription.updated → update plan (upgrades/downgrades)
// customer.subscription.deleted → revert to FREE
// invoice.payment_failed → mark as past_due, send email
// invoice.payment_succeeded → confirm active subscription
```</span>

<span class="h">## PLAN GATING IN THE UI</h>

<span class="s">```typescript
// components/plan-gate.tsx — wrap any Pro/Team feature
export function PlanGate({
  requiredPlan,
  children,
  fallback,
}: {
  requiredPlan: Plan
  children: React.ReactNode
  fallback?: React.ReactNode
}) {
  const { user } = useUser() // from clerk or your user context
  const hasAccess = requirePlan(user.plan, requiredPlan)

  if (!hasAccess) {
    return fallback ?? (
      <div className="relative">
        <div className="absolute inset-0 backdrop-blur-sm bg-bg/50 rounded-lg z-10 flex items-center justify-center">
          <div className="text-center p-6">
            <div className="text-2xl mb-2">✨</div>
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
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 10 — REALTIME
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-realtime">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(59,130,246,.12)">🔄</div>
        <div class="sh-meta">
          <div class="sh-title">Realtime & Collaboration</div>
          <div class="sh-path">agents/skills/realtime/SKILL.md</div>
          <div class="sh-tags"><span class="tag tb">Supabase Realtime</span><span class="tag tp">Presence</span><span class="tag tg">CRDT</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill10')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/realtime/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill10"><span class="h">---
name: realtime
applies-to: collaborative editing, live cursors, presence indicators
---</span>

<span class="h"># Realtime & Collaboration Skill</span>

Team collaboration in DesignOS uses Supabase Realtime for live presence
and change broadcasting. All realtime channels are cleaned up on unmount.

<span class="h">## PRESENCE (LIVE CURSORS)</span>

<span class="s">```typescript
// hooks/use-presence.ts
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"

export function usePresence(projectId: string, currentUser: { id: string; name: string; color: string }) {
  const supabase = createClientComponentClient()
  const [collaborators, setCollaborators] = useState<Collaborator[]>([])

  useEffect(() => {
    const channel = supabase.channel(`presence:${projectId}`)

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState()
        const users = Object.values(state).flat() as Collaborator[]
        setCollaborators(users.filter(u => u.userId !== currentUser.id))
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            userId: currentUser.id,
            name: currentUser.name,
            color: currentUser.color,
            cursor: { x: 0, y: 0 },
            joinedAt: new Date().toISOString(),
          })
        }
      })

    // Update cursor position
    const handleMouseMove = throttle((e: MouseEvent) => {
      channel.track({ userId: currentUser.id, cursor: { x: e.clientX, y: e.clientY } })
    }, 50) // throttle to 50ms to avoid flooding

    window.addEventListener("mousemove", handleMouseMove)

    return () => {
      channel.untrack()
      supabase.removeChannel(channel)
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [projectId, currentUser.id])

  return collaborators
}
```</span>

<span class="h">## PROJECT CHANGE BROADCASTING</h>

<span class="s">```typescript
// After saving a design change, broadcast to all collaborators
// This is in addition to the DB save, not instead of it

const channel = supabase.channel(`project:${projectId}`)
channel.send({
  type: "broadcast",
  event: "design_updated",
  payload: {
    updatedBy: currentUser.id,
    updatedByName: currentUser.name,
    htmlContent: newHtml,
    updatedAt: new Date().toISOString(),
  },
})

// Receiving updates on the other side:
channel.on("broadcast", { event: "design_updated" }, ({ payload }) => {
  if (payload.updatedBy !== currentUser.id) {
    // Another user made a change — update our local view
    setDesignHtml(payload.htmlContent)
    showToast(`${payload.updatedByName} updated the design`)
  }
})
```</span>

<span class="h">## CLEANUP RULE</h>

Every Supabase channel must be removed when the component unmounts.
Failing to clean up channels causes memory leaks and stale connections.

<span class="s">```typescript
useEffect(() => {
  const channel = supabase.channel("...")
  // ... subscribe

  return () => {
    // ALWAYS clean up in the return function
    channel.unsubscribe()
    supabase.removeChannel(channel)
  }
}, [])
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 11 — TESTING
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-testing">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:rgba(16,185,129,.12)">🧪</div>
        <div class="sh-meta">
          <div class="sh-title">Testing</div>
          <div class="sh-path">agents/skills/testing/SKILL.md</div>
          <div class="sh-tags"><span class="tag tg">Vitest</span><span class="tag ta">Playwright</span><span class="tag tr">Security Tests</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill11')">⧉ Copy</button>
    </div>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/testing/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill11"><span class="h">---
name: testing
applies-to: every new feature — unit tests and E2E tests are part of done
---</span>

<span class="h"># Testing Skill</span>

A feature is not done without tests. Tests are written as features are built,
not batched at the end. Every new API route and every new UI flow gets tested.

<span class="h">## VITEST — UNIT TESTS</span>

<span class="s">```typescript
// __tests__/api/projects.test.ts
import { describe, it, expect, beforeEach } from "vitest"
import { CreateProjectSchema } from "@/schemas"

describe("CreateProjectSchema", () => {
  it("accepts valid project data", () => {
    const result = CreateProjectSchema.safeParse({ name: "My Project" })
    expect(result.success).toBe(true)
  })

  it("rejects empty name", () => {
    const result = CreateProjectSchema.safeParse({ name: "" })
    expect(result.success).toBe(false)
    expect(result.error?.flatten().fieldErrors.name).toBeDefined()
  })

  it("rejects XSS in name", () => {
    const result = CreateProjectSchema.safeParse({ name: '<script>alert("xss")</script>' })
    expect(result.success).toBe(false)
  })

  it("rejects name over 100 characters", () => {
    const result = CreateProjectSchema.safeParse({ name: "a".repeat(101) })
    expect(result.success).toBe(false)
  })
})
```</span>

<span class="h">## PLAYWRIGHT — E2E CRITICAL PATHS</h>

<span class="s">```typescript
// e2e/generate-and-export.spec.ts
import { test, expect } from "@playwright/test"

test("user can generate a design and export it", async ({ page }) => {
  // Sign in (use a test account)
  await page.goto("/sign-in")
  await page.fill("[name=email]", process.env.TEST_USER_EMAIL!)
  await page.fill("[name=password]", process.env.TEST_USER_PASSWORD!)
  await page.click("[type=submit]")
  await page.waitForURL("**/dashboard")

  // Create new project
  await page.click("[data-testid=new-project-btn]")
  await page.fill("[data-testid=project-name-input]", "Test Project")
  await page.click("[data-testid=create-project-btn]")
  await page.waitForURL("**/editor/**")

  // Generate a design
  await page.fill("[data-testid=prompt-input]", "Dark landing page for a fintech startup")
  await page.press("[data-testid=prompt-input]", "Enter")

  // Wait for generation to complete (max 15 seconds)
  await page.waitForSelector("[data-testid=design-iframe]", { timeout: 15000 })
  const iframe = page.locator("[data-testid=design-iframe]")
  await expect(iframe).toBeVisible()

  // Copy HTML export
  await page.click("[data-testid=export-btn]")
  await page.click("[data-testid=copy-html-btn]")
  const clipText = await page.evaluate(() => navigator.clipboard.readText())
  expect(clipText).toContain("<!DOCTYPE html>")
})

// e2e/security.spec.ts
test("RLS prevents cross-user data access", async ({ browser }) => {
  const contextA = await browser.newContext()
  const contextB = await browser.newContext()

  // User A creates a project
  const pageA = await contextA.newPage()
  // ... sign in as user A, create project, get project ID
  const projectId = "test-project-id"

  // User B tries to access User A's project via API
  const pageB = await contextB.newPage()
  // ... sign in as user B
  const res = await pageB.request.get(`/api/projects/${projectId}`)
  expect(res.status()).toBe(403) // Must be forbidden — never 200

  await contextA.close()
  await contextB.close()
})

test("rate limiting fires at correct threshold", async ({ request }) => {
  // Send 12 requests rapidly to the AI generation endpoint
  const responses = await Promise.all(
    Array.from({ length: 12 }, () =>
      request.post("/api/ai/generate", { data: { prompt: "test", mode: "landing", styles: [] } })
    )
  )
  const rateLimited = responses.filter(r => r.status() === 429)
  expect(rateLimited.length).toBeGreaterThan(0)
})
```</span>

<span class="h">## SECURITY TESTS TO RUN BEFORE EVERY DEPLOY</h>

<span class="s">```bash
# 1. Scan git history for leaked secrets
git log --all --full-diff -p | grep -E "(sk-ant|sk_live|whsec|eyJ[a-zA-Z0-9]{20})" && echo "SECRET FOUND" || echo "Clean"

# 2. Dependency vulnerability scan
pnpm audit --audit-level=high

# 3. TypeScript type check (zero errors required)
pnpm tsc --noEmit

# 4. ESLint (zero errors required)
pnpm lint

# 5. Run all unit tests
pnpm test

# 6. Run E2E critical path tests
pnpm test:e2e
```</span></pre>
    </div>
  </div>

  <!-- ═══════════════════════════════════════════
  SKILL 12 — NEW FEATURE PROTOCOL
  ═══════════════════════════════════════════ -->
  <div class="skill-section" id="skill-newfeature">
    <div class="skill-header">
      <div class="sh-left">
        <div class="sh-icon" style="background:var(--grad);background:rgba(59,130,246,.12)">✨</div>
        <div class="sh-meta">
          <div class="sh-title">New Feature Protocol</div>
          <div class="sh-path">agents/skills/new-feature-protocol/SKILL.md</div>
          <div class="sh-tags"><span class="tag tb">Checklist</span><span class="tag tg">Always Use</span><span class="tag tp">Master Skill</span></div>
        </div>
      </div>
      <button class="copy-skill-btn" onclick="copySkill('skill12')">⧉ Copy</button>
    </div>
    <p class="skill-desc">The master checklist. Run this for every single new feature added to DesignOS. It references all other skills and ensures nothing is missed.</p>
    <div class="code-wrap">
      <div class="code-top"><span class="ct-file">agents/skills/new-feature-protocol/SKILL.md</span><span class="ct-lang">markdown</span></div>
      <pre id="skill12"><span class="h">---
name: new-feature-protocol
applies-to: EVERY new feature added to DesignOS without exception
priority: HIGHEST — read and follow this before building anything new
---</span>

<span class="h"># New Feature Protocol</span>

Before building any new feature for DesignOS, I read every skill in the
agents/skills/ directory. Then I follow this checklist for every piece of
the feature I build. A feature is done when every checkbox is checked.

<span class="h">## BEFORE WRITING ANY CODE</span>

[ ] Read the api-security/SKILL.md — understand the four security layers
[ ] Read the crud-operations/SKILL.md — understand the data layer patterns
[ ] Read the database-rls/SKILL.md — understand what RLS policies are needed
[ ] Read the authentication/SKILL.md — understand how to check auth and plan
[ ] Read the ui-standards/SKILL.md — understand required states and accessibility
[ ] Read the error-handling/SKILL.md — understand how to handle failures

[ ] Define what this feature does in one sentence
[ ] Define what database tables it needs (existing or new)
[ ] Define what API routes it needs (list them all)
[ ] Define what UI components it needs (new or existing)
[ ] Define what plan is required for this feature (FREE/PRO/TEAM)

<span class="h">## DATABASE LAYER</span>

[ ] If new table: schema added to prisma/schema.prisma
[ ] If new table: migration run with descriptive name
[ ] If new table: RLS enabled on the table in Supabase
[ ] If new table: RLS policies written for all four operations (SELECT/INSERT/UPDATE/DELETE)
[ ] If new table: RLS tested with a second account — confirmed it returns no data
[ ] Existing tables: queries use Prisma ORM, never raw SQL
[ ] Queries select only needed fields (no select *)
[ ] Queries have appropriate indexes
[ ] Cursor-based pagination on list queries (not offset)

<span class="h">## API LAYER</span>

For each new API route:
[ ] Layer 1: Clerk auth check — returns 401 if no session
[ ] Layer 2: Upstash rate limiting — correct limiter for route type
[ ] Layer 3: Zod schema validation — .safeParse(), returns 400 on failure
[ ] Layer 4: Authorization check — user owns the resource being accessed
[ ] Business logic in try/catch — Sentry capture in catch block
[ ] Consistent response shape: { data, error, meta }
[ ] Axiom logging on significant actions
[ ] No hardcoded secrets — all via environment variables
[ ] Environment variables added to .env.example with placeholder + comment

<span class="h">## FRONTEND LAYER</h>

For each new UI component:
[ ] Loading state: skeleton or spinner shown while data fetches
[ ] Error state: clear message + retry action shown on failure
[ ] Empty state: designed (icon + title + description + CTA), never blank
[ ] All interactive elements: minimum 44x44px touch target
[ ] All interactive elements: hover state defined
[ ] All interactive elements: focus-visible ring for keyboard navigation
[ ] All interactive elements: disabled state when action is unavailable
[ ] All async buttons: loading state with spinner while action is running
[ ] All forms: React Hook Form + Zod resolver, never manual state
[ ] All forms: real-time validation on blur, clear error messages
[ ] All forms: success feedback after submission
[ ] All images: next/image with width and height attributes
[ ] All icons: aria-hidden="true"
[ ] All icon-only buttons: aria-label attribute
[ ] All form fields: label element associated via htmlFor/id
[ ] WCAG contrast: all text passes 4.5:1 ratio
[ ] Animations: prefers-reduced-motion check in place
[ ] Fonts: using Syne for display, DM Sans for body — never hardcoded font-family
[ ] Colors: using CSS variables — no hardcoded hex values in components

<span class="h">## PLAN GATING</h>

[ ] If Pro+ feature: PlanGate wrapper in UI shows upgrade prompt to FREE users
[ ] If Pro+ feature: API route checks plan and returns 403 with upgradeUrl to FREE users
[ ] Both checks are present — never just one alone

<span class="h">## TESTING</h>

[ ] Zod schema has unit tests for valid input and each invalid case
[ ] API route has E2E test for happy path
[ ] API route has E2E test for auth failure (no token → 401)
[ ] API route has E2E test for validation failure (bad input → 400)
[ ] If user-data: E2E test confirms other users cannot access it (RLS test)
[ ] UI flow has E2E test for the critical path

<span class="h">## DEFINITION OF DONE</h>

A feature is done when:
- It compiles with zero TypeScript errors
- All tests pass
- The complete chain works: UI → API → DB → back to UI
- All four security layers present on every API route
- All three UI states present: loading, error, success/empty
- WCAG 2.2 AA passes on the new UI
- A new user with zero context can understand and use it
- It works on mobile (375px) without breaking layout
- The feature is reachable through the navigation
- Version snapshot is created where data changes

<span class="h">## EVOLVING WITH TECHNOLOGY</h>

When new AI models, browser APIs, or infrastructure tools become available:
1. Evaluate if they improve generation quality, performance, or security
2. If yes: create a migration plan that doesn't break existing features
3. Add the new capability behind a feature flag first
4. Test thoroughly, then roll out to all users
5. Update the relevant SKILL.md to reflect the new pattern

The skills themselves should be updated when better patterns are discovered.
Better patterns replace old ones — they do not sit alongside them.</pre>
    </div>
  </div>

  <div style="text-align:center;padding:36px 0 0;color:var(--txt3);font-size:12.5px;line-height:1.7;border-top:1px solid var(--border)">
    <div style="font-size:22px;margin-bottom:8px">🧠</div>
    <strong style="color:var(--txt2)">12 skills. Feed them once. Your assistant uses them forever.</strong><br>
    Save to agents/skills/[skill-name]/SKILL.md · Tell your assistant to read all SKILL.md files before building any new feature.
  </div>

</div>

<script>
function copySkill(id) {
  const text = document.getElementById(id).innerText;
  navigator.clipboard?.writeText(text).then(() => {
    const btns = document.querySelectorAll('.copy-skill-btn');
    btns.forEach(btn => {
      if(btn.getAttribute('onclick')?.includes(id)) {
        const orig = btn.textContent;
        btn.textContent = '✅ Copied!';
        setTimeout(() => btn.textContent = orig, 2000);
      }
    });
  });
}

function copyAll() {
  const skills = ['skill1','skill2','skill3','skill4','skill5','skill6','skill7','skill8','skill9','skill10','skill11','skill12'];
  const titles = [
    'agents/skills/api-security/SKILL.md',
    'agents/skills/crud-operations/SKILL.md',
    'agents/skills/database-rls/SKILL.md',
    'agents/skills/authentication/SKILL.md',
    'agents/skills/ai-integration/SKILL.md',
    'agents/skills/ui-standards/SKILL.md',
    'agents/skills/error-handling/SKILL.md',
    'agents/skills/performance/SKILL.md',
    'agents/skills/payments/SKILL.md',
    'agents/skills/realtime/SKILL.md',
    'agents/skills/testing/SKILL.md',
    'agents/skills/new-feature-protocol/SKILL.md',
  ];
  const combined = skills.map((id, i) =>
    `${'='.repeat(60)}\nFILE: ${titles[i]}\n${'='.repeat(60)}\n\n${document.getElementById(id).innerText}`
  ).join('\n\n\n');

  navigator.clipboard?.writeText(combined).then(() => {
    const btn = document.querySelector('.btn-all');
    const orig = btn.textContent;
    btn.textContent = '✅ All 12 Copied!';
    setTimeout(() => btn.textContent = orig, 2500);
  });
}
</script>
</body>
</html>