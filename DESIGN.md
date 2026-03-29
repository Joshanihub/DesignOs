# NexaForge Design System

## Product Intent
NexaForge is an AI-native design operating system built to match and surpass Google Stitch, Figma-style prototyping, and agent-driven app generation workflows.

The product standard is:
- Spatial, multi-screen, AI-assisted design by default
- Production-ready output, not disposable demos
- Security and accessibility treated as core product features
- Visual quality that feels deliberate, editorial, and high-trust

## Core Experience Pillars

### 1. Infinite Canvas
- Every project is a spatial workspace, not a single-page editor
- Screens, flows, annotations, and generated variants live together
- Users should understand hierarchy through layout, zoom, and grouping

### 2. Agent-Native Workflow
- AI is not a side chatbot; it is an active design collaborator
- Prompts, design rules, critique, and automation must feel integrated
- Agent actions need visible progress, status, and reversibility

### 3. DESIGN.md
- Each project should support a portable markdown design contract
- DESIGN.md stores palette, typography, spacing, component patterns, motion, and tone
- Editing DESIGN.md should be capable of updating downstream output consistently

### 4. Multi-Screen Prototyping
- Generation should support full flows, not isolated screens
- Screens should preserve shared navigation, visual language, and component logic
- Prototype mode should make relationships visible and testable

### 5. Exportable, Buildable Output
- Generated output must be useful to engineers
- Export targets should favor real frameworks and clean structure
- React and Next.js export are first-class priorities

## Visual Direction

### Typography
- Prefer expressive display typography paired with clean, readable body text
- Avoid default-safe UI stacks as the primary visual identity
- Type hierarchy must clearly separate product chrome, content, and system metadata

### Color
- Backgrounds should carry atmosphere through gradients, glows, panels, or texture
- Accent color should be intentional and limited
- Surfaces must communicate structure and depth without noisy decoration

### Motion
- Use motion to explain state changes, reveals, and hierarchy
- Avoid ornamental animation without product purpose
- Respect `prefers-reduced-motion`

### Density
- Default to clear grouping, not clutter
- Advanced capability can be dense, but the first-run experience must remain legible
- Complex tools should use progressive disclosure

## UX Rules
- Keyboard accessibility is mandatory for core workflows
- Empty states need guidance, not just absence
- Error states must explain what happened and what the user can do next
- Critical actions must expose status and recovery paths

## Security Baseline
- No public API route without auth, validation, rate limiting, and explicit error handling
- Secrets remain server-side; only `NEXT_PUBLIC_` keys may reach the browser
- Database access assumes row-level security by default
- User-provided inputs must be validated before persistence or model use

## Quality Bar
- Production-readiness beats demo breadth
- New surfaces should make the roadmap more actionable, not more decorative
- If a feature is not yet fully implemented, represent it honestly with clear scope and checkpoints
