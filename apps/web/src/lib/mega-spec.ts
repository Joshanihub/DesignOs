export const stitchParity = [
  {
    feature: "AI-native infinite canvas",
    implementation: "Infinite canvas workspace with multi-board layout, zoom, pan, and spatial organization.",
    status: "Exceeded",
  },
  {
    feature: "DESIGN.md rules file",
    implementation: "Portable DESIGN.md plus AGENT.md workflow for reusable design rules and agent context.",
    status: "Exceeded",
  },
  {
    feature: "Multi-screen generation",
    implementation: "Generate complete user flows with shared design language, navigation states, and journey mapping.",
    status: "Exceeded",
  },
  {
    feature: "Interactive prototyping",
    implementation: "Prototype mode with screen linking, hotspot creation, play mode, and shareable previews.",
    status: "Exceeded",
  },
  {
    feature: "Voice mode",
    implementation: "Voice prompts, spoken critique, and live design iteration hooks.",
    status: "Matched",
  },
  {
    feature: "Agent Manager",
    implementation: "Parallel task orchestration, visible progress, execution history, and task controls.",
    status: "Exceeded",
  },
  {
    feature: "React app export",
    implementation: "Next.js-first export path with structured components and project scaffolding.",
    status: "Exceeded",
  },
  {
    feature: "3D spatial workspace",
    implementation: "Three.js-backed spatial canvas for layered, depth-aware composition.",
    status: "Exceeded",
  },
]

export const securityRules = [
  "Secrets stay in server-only env vars; only deliberate NEXT_PUBLIC_ values reach the client.",
  "All public routes require auth checks, Zod validation, rate limiting, and explicit error handling.",
  "Supabase/Postgres tables are protected with row-level security before launch.",
  "High-risk flows need automated coverage for XSS, IDOR, rate limit, and webhook forgery cases.",
]

export const buildCheckpoints = [
  "Checkpoint 1: infrastructure, auth, database, rate limiting, monitoring, CI",
  "Checkpoint 2: dashboard, editor shell, project CRUD, autosave, versioning",
  "Checkpoint 3: AI generation, streaming, quality gate, image and voice inputs",
  "Checkpoint 4: Stitch parity features: canvas, DESIGN.md, multi-screen, prototype, agents",
  "Checkpoint 5: export, publish, gallery, collaboration, billing, launch hardening",
]

export const appFlow = [
  "Visitor lands on the marketing site and sees the platform story, proof, and launch path.",
  "User signs in, triggers sync/webhooks, and enters guided onboarding.",
  "Dashboard surfaces projects, usage, recent generations, and quick-start paths.",
  "Editor opens into an infinite canvas with design, code, prototype, and agent workflows.",
  "AI generation streams into the workspace, then persists versions and usage data.",
  "Prototype mode expands into linked multi-screen flows with sharing and export.",
  "Billing, teams, collaboration, and publishing complete the SaaS lifecycle.",
]

export const masterPrompt = String.raw`══════════════════════════════════════════════════════════════════════
NEXAFORGE UI STUDIO — COMPLETE PRODUCTION BUILD SPECIFICATION
══════════════════════════════════════════════════════════════════════

Build NexaForge as an AI-native design operating system that matches and exceeds Google Stitch.

Non-negotiables:
- Production quality, not placeholder scaffolding
- Auth + validation + rate limiting + error handling on every public route
- RLS before launch on user-owned tables
- DESIGN.md as a first-class project artifact
- Multi-screen generation, prototype linking, Agent Manager, and export-ready output

Core stack:
- Next.js App Router + TypeScript strict mode
- Tailwind + accessible component primitives
- Fabric.js / canvas workspace
- Anthropic-led generation with streaming
- Prisma + Supabase/Postgres + RLS
- Authentication
- Stripe billing
- Upstash rate limiting

Core product surfaces:
- Infinite canvas workspace
- DESIGN.md import/export and propagation
- Multi-screen generation
- Interactive prototype mode
- Voice prompt and critique mode
- Agent Manager with visible progress
- React / Next.js export
- 3D spatial workspace

Security baseline:
- Secrets are server-only unless explicitly safe for NEXT_PUBLIC_
- Use Zod.safeParse on request bodies
- Enforce endpoint-specific rate limits
- Verify webhook signatures
- Add CSP and secure headers
- Cover XSS, IDOR, RLS, and rate-limit regressions with tests

Implementation order:
1. Infrastructure and security baseline
2. Core editor shell and project model
3. AI generation and prompt pipeline
4. Stitch-parity workflow features
5. Export, publishing, collaboration, billing, launch hardening

Standard:
- If it is not secure, testable, accessible, and exportable, it is not done.
`
