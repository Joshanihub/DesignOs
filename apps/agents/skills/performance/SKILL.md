---
name: performance
applies-to: all pages, components, API routes, and data fetching
---

# Performance Skill

DesignOS targets: marketing pages Lighthouse 98+, editor TTI under 2s,
AI first token under 800ms, canvas 60fps always, bundle under 250KB.
Every new feature must maintain these targets.

## IMAGES - ALWAYS NEXT/IMAGE

```typescript
// Never use raw <img> tags. Always next/image.
import Image from "next/image"

// For known dimensions
<Image src={thumbnailUrl} alt="Design thumbnail" width={320} height={180} className="rounded-lg object-cover" />

// For fill layouts
<div className="relative aspect-video">
  <Image src={thumbnailUrl} alt="Design preview" fill className="object-cover rounded-lg" />
</div>

// For above-fold images - no lazy loading
<Image src={heroImage} alt="Hero" priority width={1200} height={600} />
```

## FONTS - ALWAYS NEXT/FONT

```typescript
// app/layout.tsx - define fonts once, use everywhere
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
```

## LAZY LOADING HEAVY COMPONENTS

```typescript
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

// Load only when the panel is actually opened - not on page load
function EditorRightPanel({ activeTab }) {
  return (
    <>
      {activeTab === "code" && <MonacoEditor />}
      {activeTab === "3d" && <ThreeDCanvas />}
      {activeTab === "animate" && <AnimationTimeline />}
    </>
  )
}
```

## REDIS CACHING FOR AI RESPONSES

```typescript
// Cache identical prompts for 30 minutes - saves API cost + speeds up repeat requests
import { redis } from "@/lib/redis"
import { createHash } from "crypto"

function buildCacheKey(enrichedPrompt: string): string {
  return `gen:${createHash("sha256").update(enrichedPrompt).digest("hex").slice(0, 16)}` 
}

// In the generation route:
const cacheKey = buildCacheKey(enrichedPrompt)
const cached = await redis.get(cacheKey)
if (cached) {
  // Return cached result immediately - no Claude API call needed
  return streamCachedResponse(cached as string)
}

// After generation:
await redis.setex(cacheKey, 1800, fullHtml) // cache for 30 minutes
```

## REACT SERVER COMPONENTS FOR DATA PAGES

```typescript
// CORRECT: Fetch data in RSC - zero client-side fetch on initial load
// app/(dashboard)/dashboard/page.tsx
export default async function DashboardPage() {
  const { userId } = auth()
  const projects = await prisma.project.findMany({
    where: { userId: getUserIdFromSupabaseId(userId), deletedAt: null },
    take: 20,
    orderBy: { updatedAt: "desc" },
  })
  return <Dashboard initialProjects={projects} />
}

// WRONG: Never do this in a new page - creates unnecessary client bundle
"use client"
export default function DashboardPage() {
  const [projects, setProjects] = useState([])
  useEffect(() => { fetch("/api/projects").then(r => r.json()).then(setProjects) }, [])
  // ...
}
```

## VIRTUAL SCROLLING FOR LONG LISTS

```typescript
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
```

## BUNDLE OPTIMIZATION

```typescript
// Dynamic imports for code splitting
const HeavyChart = dynamic(() => import("@/components/charts/HeavyChart"), {
  loading: () => <ChartSkeleton />,
})

// Tree-shaking unused exports
export { Button, Input, Card } // Only export what's used

// Remove unused dependencies
// Regularly audit: npm ls --depth=0
```

## DATABASE QUERY OPTIMIZATION

```typescript
// Always select only needed fields
const projects = await prisma.project.findMany({
  select: {
    id: true,
    name: true,
    thumbnail: true,
    updatedAt: true,
    // Don't select htmlContent unless needed
  },
})

// Use indexes for WHERE clauses
const userProjects = await prisma.project.findMany({
  where: { userId, deletedAt: null }, // Both fields should be indexed
  orderBy: { updatedAt: "desc" },
  take: 20,
})

// Batch queries instead of N+1
const projectsWithUsers = await prisma.project.findMany({
  include: {
    user: { select: { name: true, avatar: true } },
  },
})
```

## API RESPONSE COMPRESSION

```typescript
// next.config.js
module.exports = {
  compress: true,
  
  async headers() {
    return [
      {
        source: "/api/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
    ]
  },
}
```

## CLIENT-SIDE CACHING WITH TANSTACK QUERY

```typescript
// Configure stale time and cache time appropriately
export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: fetchProjects,
    staleTime: 30_000, // 30 seconds - data is fresh for 30s
    cacheTime: 300_000, // 5 minutes - keep in cache for 5min
  })
}

// Prefetch data for better UX
const queryClient = useQueryClient()
const prefetchProject = (projectId: string) => {
  queryClient.prefetchQuery({
    queryKey: ["project", projectId],
    queryFn: () => fetchProject(projectId),
  })
}
```

## PERFORMANCE MONITORING

```typescript
// lib/performance/monitor.ts
export function reportWebVitals(metric: NextWebVitalsMetric) {
  // Send to analytics
  analytics.track("web_vital", {
    name: metric.name,
    value: metric.value,
    id: metric.id,
  })

  // Alert on performance regressions
  if (metric.name === "LCP" && metric.value > 2500) {
    alertTeam("LCP regression detected", { value: metric.value })
  }
}

// Custom performance markers
export function markPerformance(name: string) {
  performance.mark(`${name}-start`)
}

export function measurePerformance(name: string) {
  performance.mark(`${name}-end`)
  performance.measure(name, `${name}-start`, `${name}-end`)
}
```

## LAZY LOADING STRATEGIES

```typescript
// Intersection Observer for lazy loading
export function useLazyLoad(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Load content
          loadContent()
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [])
}

// Progressive image loading
export function ProgressiveImage({ src, alt, ...props }) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isInView, setIsInView] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    )

    if (imgRef.current) observer.observe(imgRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={imgRef} className="relative">
      {isInView && (
        <img
          src={src}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          className={`transition-opacity duration-300 ${isLoaded ? "opacity-100" : "opacity-0"}`}
          {...props}
        />
      )}
      {!isLoaded && <div className="animate-pulse bg-bg-3 rounded-lg" />}
    </div>
  )
}
```

## MEMORY MANAGEMENT

```typescript
// Clean up event listeners and subscriptions
useEffect(() => {
  const subscription = subscribeToUpdates()
  
  return () => {
    subscription.unsubscribe()
  }
}, [])

// Avoid memory leaks in closures
const handleClick = useCallback(() => {
  // Use callback to prevent recreating function
  doSomething()
}, [dependency])

// Clear large objects when no longer needed
useEffect(() => {
  return () => {
    largeDataSet = null
  }
}, [])
```

## PERFORMANCE BUDGETS

```typescript
// next.config.js - enforce performance budgets
module.exports = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.performance = {
        maxAssetSize: 250 * 1024, // 250KB per asset
        maxEntrypointSize: 250 * 1024, // 250KB per entrypoint
      }
    }
    return config
  },
}
```

## CRITICAL RENDERING PATH

```typescript
// Load critical CSS inline
export default function Layout({ children }) {
  return (
    <html>
      <head>
        <style dangerouslySetInnerHTML={{ __html: criticalCSS }} />
      </head>
      <body>{children}</body>
    </html>
  )
}

// Preload important resources
export default function Document() {
  return (
    <Html>
      <Head>
        <link rel="preload" href="/fonts/syne.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/api/user" as="fetch" crossOrigin="" />
      </Head>
      <body />
    </Html>
  )
}
```

## PERFORMANCE TESTING

```typescript
// Automated performance tests
describe("Performance", () => {
  it("should load dashboard under 2 seconds", async () => {
    const start = performance.now()
    await page.goto("/dashboard")
    const loadTime = performance.now() - start
    
    expect(loadTime).toBeLessThan(2000)
  })

  it("should maintain 60fps during canvas interactions", async () => {
    const fps = await measureFPS(page, () => {
      page.click("#canvas")
      page.mouse.move(100, 100)
    })
    
    expect(fps).toBeGreaterThan(55) // Allow some variance
  })
})
```
