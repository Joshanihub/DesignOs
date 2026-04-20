---
name: ui-standards
applies-to: every UI component and page in DesignOS
---

# UI & UX Standards Skill

DesignOS must look and work like it was designed by senior product designers
at Stripe, Linear, and Vercel. These are the rules that make that possible.

## EVERY INTERACTIVE ELEMENT REQUIRES ALL OF THESE

```typescript
// Button - complete implementation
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
```

## EVERY ASYNC OPERATION NEEDS ALL THREE STATES

```typescript
// Pattern for any data-dependent section
function FeatureSection() {
  const { data, isLoading, error } = useQuery(...)

  // 1. Loading state - skeleton, never just a spinner alone
  if (isLoading) return <FeatureSectionSkeleton />

  // 2. Error state - what happened + what to do about it
  if (error) return (
    <div role="alert" className="...">
      <h3>Couldn't load features</h3>
      <p>{error.message}</p>
      <button onClick={() => refetch()}>Try again</button>
    </div>
  )

  // 3. Empty state - designed, not blank
  if (!data?.length) return (
    <div className="flex flex-col items-center py-16 gap-4">
      <div className="text-4xl">â¨</div>
      <h3 className="font-semibold">No features yet</h3>
      <p className="text-muted text-sm">Generate your first design to see features appear here</p>
      <Button href="/editor/new">Create Design</Button>
    </div>
  )

  // 4. Success state
  return <div>{data.map(item => <FeatureCard key={item.id} item={item} />)}</div>
}
```

## TYPOGRAPHY RULES

```
Font families (defined in tailwind.config.ts):
  display: 'Syne' - headings, hero text, brand elements
  body: 'DM Sans' - all body text, UI labels, descriptions
  mono: 'JetBrains Mono' - code, file paths, keyboard shortcuts

Type scale (use these Tailwind classes, not arbitrary values):
  text-xs    (12px) - captions, meta, timestamps
  text-sm    (13px) - secondary labels, helper text
  text-base  (14px) - body text, form inputs (default)
  text-lg    (16px) - primary body, card titles
  text-xl    (18px) - section subtitles
  text-2xl   (20px) - section headings
  text-3xl+  (24px+) - page headings, use font-syne

Never use arbitrary font sizes. Never use font-inter.
All heading elements use font-syne font-bold.
```

## SPACING RULES (8pt grid)

```
All spacing uses multiples of 4px (Tailwind's default unit):
  gap-1 (4px), gap-2 (8px), gap-3 (12px), gap-4 (16px),
  gap-5 (20px), gap-6 (24px), gap-8 (32px), gap-10 (40px),
  gap-12 (48px), gap-16 (64px), gap-20 (80px), gap-24 (96px)

Standard section padding: py-16 md:py-24 (64px / 96px)
Standard card padding: p-5 md:p-6 (20px / 24px)
Standard gap between cards: gap-4 (16px)
Standard form field gap: space-y-4 (16px between fields)
```

## ACCESSIBILITY REQUIREMENTS

Every page and component must meet WCAG 2.2 AA.
These are not optional - they are requirements.

- All text must pass 4.5:1 contrast ratio (use the contrast-checker utility)
- All interactive elements are reachable by keyboard Tab key
- All interactive elements have visible focus indicators (focus-visible:ring-2)
- All images have meaningful alt text (not "image" or empty)
- All icon-only buttons have aria-label attributes
- All form fields have associated label elements (not just placeholder)
- All modals trap focus and close on Escape key
- All loading states have aria-live="polite" announcements
- All pages include proper heading hierarchy (h1 -> h2 -> h3, never skip)
- prefers-reduced-motion: all animations check this preference

```typescript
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
```

## COLOR TOKENS (use CSS variables, not hex values)

```css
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
```

## RESPONSIVE DESIGN REQUIREMENTS

The entire DesignOS app must be fully responsive across all devices.

```typescript
// Mobile-first approach
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Cards stack on mobile, 2 columns on tablet, 3 on desktop */}
</div>

// Responsive typography
<h1 className="text-3xl md:text-4xl lg:text-5xl font-syne font-bold">
  {/* Larger headings on bigger screens */}
</h1>

// Responsive spacing
<section className="py-12 md:py-16 lg:py-24">
  {/* More padding on larger screens */}
</section>

// Always test on these breakpoints:
// - Mobile: 375px (iPhone SE)
// - Tablet: 768px (iPad)
// - Desktop: 1024px+
// - Large desktop: 1440px+
```

## DARK THEME REQUIREMENTS

DesignOS apps must always use the current dark theme with gold accents.
No other themes should be used.

```css
/* Always use these CSS variables */
background-color: var(--bg);
color: var(--text-1);
border-color: var(--border);

/* Gold accent for primary actions */
background: linear-gradient(135deg, #F59E0B, #F97316);
color: #07090D; /* Dark text on gold */

/* Never hardcode colors */
/* Wrong: background-color: #ffffff */
/* Right: background-color: var(--bg) */
```

## COMPONENT PATTERNS

### Cards
```typescript
export function Card({ children, className, ...props }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-bg-2 p-6",
        "hover:border-border-2 hover:bg-bg-3 transition-colors",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
```

### Form Fields
```typescript
export function Input({ label, error, ...props }) {
  return (
    <div className="space-y-2">
      <label htmlFor={props.id} className="text-sm font-medium text-text-1">
        {label}
      </label>
      <input
        className={cn(
          "w-full px-3 py-2 rounded-lg border border-border bg-bg-1",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
          "placeholder:text-text-3",
          error && "border-red-500 focus:ring-red-500"
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
```

### Loading States
```typescript
export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-bg-3",
        className
      )}
      {...props}
    />
  )
}

// Use for specific content types
export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-bg-2 p-6 space-y-4">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  )
}
```

## MICRO-INTERACTIONS

All interactive elements need subtle feedback:

```typescript
// Hover states
"hover:bg-bg-3 hover:border-border-2"

// Active states
"active:scale-95 active:bg-bg-4"

// Focus states
"focus:outline-none focus:ring-2 focus:ring-blue-500"

// Loading states
"disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
```

## MOTION AND ANIMATIONS

```typescript
// Check for reduced motion preference
const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")

// Animation that respects preferences
const motionProps = prefersReducedMotion 
  ? {} 
  : {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.2 }
    }

// Use Framer Motion for complex animations
import { motion } from "framer-motion"

<motion.div {...motionProps}>
  {/* Content */}
</motion.div>
```

## ICON USAGE

- Use Lucide React icons consistently
- Icons should be 16px, 20px, or 24px
- Always add `aria-hidden="true"` to decorative icons
- Icon-only buttons need `aria-label`

```typescript
import { Trash2, Plus, Settings } from "lucide-react"

// Decorative icon
<Trash2 className="w-4 h-4" aria-hidden="true" />

// Icon button
<button aria-label="Delete item">
  <Trash2 className="w-4 h-4" />
</button>
```

## ERROR AND SUCCESS STATES

```typescript
// Error state
export function ErrorState({ title, description, action }) {
  return (
    <div className="text-center py-12">
      <div className="text-4xl mb-4">â¨</div>
      <h3 className="text-lg font-semibold text-red-400 mb-2">{title}</h3>
      <p className="text-text-2 mb-4">{description}</p>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </div>
  )
}

// Success state
export function SuccessState({ title, description }) {
  return (
    <div className="text-center py-12">
      <div className="text-4xl mb-4">â</div>
      <h3 className="text-lg font-semibold text-green-400 mb-2">{title}</h3>
      <p className="text-text-2">{description}</p>
    </div>
  )
}
```
