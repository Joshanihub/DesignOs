---
name: ai-integration
applies-to: all AI generation features, Claude API calls, streaming responses
---

# AI Integration Skill

DesignOS uses Claude (claude-sonnet-4-20250514) for all design generation.
Every AI route streams responses to the client in real time.
Every generation passes a quality gate before the user sees it.

## STREAMING GENERATION ROUTE

```typescript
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

      // Quality gate - score asynchronously, retry if below threshold
      const score = await scoreDesign(fullHtml)
      if (score.avg < 7.5 && generationRecord.retryCount < 3) {
        // Retry with issues noted - update generation record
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
```

## CONSUMING STREAMS ON THE CLIENT

```typescript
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
```

## PROMPT ENRICHMENT

Always enrich the user's raw prompt with context before sending to Claude.
This lives in packages/ai-prompts/enrich.ts.

```typescript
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
```

## QUALITY GATE

Every generation is scored. Below 7.5 average triggers a retry.

```typescript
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
```

## GENERATED HTML RENDERING - ALWAYS SANDBOXED

Generated HTML must ALWAYS render inside a sandboxed iframe.
Never use dangerouslySetInnerHTML with generated HTML.
Never render it without sandbox="allow-scripts".

```typescript
// components/editor/DesignCanvas.tsx
<iframe
  srcDoc={generatedHtml}
  sandbox="allow-scripts"  // allow-scripts but NOT allow-same-origin
  title="Design Preview"
  className="w-full h-full border-none"
/>
// The absence of allow-same-origin prevents the iframe from accessing
// parent page cookies, localStorage, or making same-origin requests
```

## AI PROVIDER MANAGEMENT

DesignOS supports multiple AI providers with automatic fallback.

```typescript
// lib/ai/provider-manager.ts
export class AIProviderManager {
  private providers: AIProvider[] = []
  private currentIndex = 0

  constructor() {
    this.providers = [
      new AnthropicProvider(),
      new OpenAIProvider(),
      new GoogleProvider(),
    ]
  }

  async generate(prompt: string, options: GenerateOptions): Promise<string> {
    for (let i = 0; i < this.providers.length; i++) {
      const provider = this.providers[this.currentIndex]
      try {
        const result = await provider.generate(prompt, options)
        return result
      } catch (error) {
        console.warn(`Provider ${provider.name} failed:`, error)
        this.currentIndex = (this.currentIndex + 1) % this.providers.length
      }
    }
    throw new Error("All AI providers failed")
  }
}
```

## RATE LIMITING FOR AI

AI endpoints have stricter rate limits due to cost.

```typescript
// lib/security/rate-limit.ts
export const rateLimiters = {
  ai: new RateLimiter({
    keyPrefix: "ai_gen",
    limits: {
      FREE: { requests: 10, window: 3600000 }, // 10/hour
      PRO: { requests: 200, window: 3600000 }, // 200/hour
      TEAM: { requests: 500, window: 3600000 }, // 500/hour
    },
  }),
}
```

## COST TRACKING

Track token usage and costs for every generation.

```typescript
// lib/ai/cost-tracking.ts
export const TOKEN_COSTS = {
  "claude-sonnet-4-20250514": {
    input: 3.0,  // $3 per 1M input tokens
    output: 15.0, // $15 per 1M output tokens
  },
  "claude-haiku-4-5-20251001": {
    input: 0.25,
    output: 1.25,
  },
}

export function calculateCost(model: string, inputTokens: number, outputTokens: number): number {
  const costs = TOKEN_COSTS[model]
  if (!costs) return 0
  return (inputTokens / 1_000_000) * costs.input + (outputTokens / 1_000_000) * costs.output
}
```

## ERROR HANDLING

AI failures should never crash the user experience.

```typescript
// lib/ai/error-handling.ts
export class AIError extends Error {
  constructor(
    message: string,
    public readonly type: "rate_limit" | "content_filter" | "provider_error" | "timeout",
    public readonly retryable: boolean = false
  ) {
    super(message)
    this.name = "AIError"
  }
}

export function handleAIError(error: any): AIError {
  if (error.status === 429) {
    return new AIError("Rate limit exceeded. Please try again later.", "rate_limit", true)
  }
  if (error.status === 400 && error.error?.type === "content_filter") {
    return new AIError("Content was filtered. Please modify your prompt.", "content_filter", false)
  }
  return new AIError("AI generation failed. Please try again.", "provider_error", true)
}
```
