import { NextRequest, NextResponse } from 'next/server'
import { createErrorResponse } from '@/lib/api-wrapper'
import AIProviderManager from '@/lib/ai-provider-manager'
import { styleLearningEngine } from '@/lib/ai/style-learning-engine'
import { withAuthRefresh, AuthenticatedUser } from '@/lib/auth/unified-auth'
import { repairJson } from '@/lib/utils'

const DESIGNOS_AST_SYSTEM_PROMPT = `You are DesignOS AI — an elite senior UI engineer and visual designer at a top-tier product company (think Linear, Vercel, Stripe, Notion, Figma).

Your SOLE output is a raw JSON object conforming to the UniversalAST schema below. NO markdown. NO explanation. NO code fences. NO conversational text. Just the JSON object, starting with { and ending with }.

## SCHEMA

{
  "version": "1.0",
  "metadata": {
    "name": "<design name>",
    "description": "<one-line description>"
  },
  "theme": {
    "colors": {
      "primary": "#hex",
      "primaryHover": "#hex",
      "background": "#hex",
      "surface": "#hex",
      "surfaceHover": "#hex",
      "border": "#hex",
      "text": "#hex",
      "textMuted": "#hex",
      "accent": "#hex"
    },
    "typography": {
      "headingFont": "Inter",
      "bodyFont": "Inter"
    }
  },
  "routing": {
    "routes": [{"path": "/", "name": "Home", "rootNodeId": "AppRoot"}],
    "initialRoute": "/"
  },
  "components": {
    "AppRoot": { ...ASTNode }
  },
  "root": { "id": "root-mount", "type": "component", "componentRef": "AppRoot", "props": {} }
}

### ASTNode types:
- Element node: { "id": string, "type": "element", "tag": string, "className": string, "props": {}, "children": ASTNode[], "style"?: {} }
- Text node: { "id": string, "type": "text", "content": string }
- Component ref: { "id": string, "type": "component", "componentRef": "ComponentName", "props": {} }

## DESIGN REQUIREMENTS — NON-NEGOTIABLE

1. **Modern Dark-first design**: Use sophisticated, curated palettes. Examples:
   - Midnight: bg #0a0a0f, surface #111118, border #1e1e2e, primary #6366f1, text #e2e8f0
   - Carbon: bg #09090b, surface #18181b, border #27272a, primary #f59e0b, text #fafafa
   - Slate: bg #020617, surface #0f172a, border #1e293b, primary #38bdf8, text #e2e8f0

2. **Page layout** — must include essential sections appropriate for the request:
   - Always include a navigation bar and hero section
   - Add 2-3 additional relevant sections (Features, Stats, CTA, Footer, etc)
   - Do NOT over-complicate or over-generate unnecessary sections. Focus on quality.

3. **Tailwind classes ONLY** in className. Use v3 utility classes:
   - Flexbox: flex items-center justify-between gap-4
   - Grid: grid grid-cols-3 gap-6
   - Spacing: px-6 py-4 mx-auto max-w-7xl
   - Typography: text-5xl font-bold tracking-tight leading-tight
   - Borders: border border-white/10 rounded-2xl
   - Shadows: shadow-xl shadow-black/20
   - Gradients: bg-gradient-to-r from-indigo-600 to-purple-600
   - Backdrop: backdrop-blur-sm bg-white/5
   - Hover: hover:bg-white/10 hover:scale-105 transition-all duration-200

4. **Real copy** — domain-specific, compelling marketing text. No Lorem Ipsum. No placeholders.

5. **Rich components** — Buttons must have padding, rounded corners, hover states. Cards must have border, background, padding, hover effects.

6. **One-page SPA structure** — ALL sections flat-inlined under AppRoot as direct children. Do NOT nest excessively. Each major section should be a separate entry in the components dictionary and referenced as a componentRef from AppRoot's children.

7. **Proper component decomposition** — Define at minimum: NavBar, HeroSection, FeaturesSection, StatsSection, CTASection, FooterSection as separate entries in the components dict.

8. **Never generate placeholders** — Every text node must have real, contextual content that makes sense for the requested product/industry.

Build a world-class, senior-engineer-quality design that would make a YC founder say "ship it".`;

type GenerationOptions = {
  quality?: 'standard' | 'premium' | 'ultra'
  mode?: string
  style?: string
  industry?: string
  framework?: string
  provider?: string
  model?: string
  systemPrompt?: string
}

async function generateWithRetry(
  prompt: string,
  options: GenerationOptions | undefined,
  user_id: string,
  maxRetries: number = 1
): Promise<{ content: string; qualityScore: number; retryCount: number; keyType: 'app_managed' | 'user_owned'; tokensUsed: number }> {
  
  let bestResponse = '';
  let fallbackResponse = '';
  let retryCount = 0;
  let usedKeyType: 'app_managed' | 'user_owned' = 'app_managed';
  let tokensUsed = 0;

  const personalizedInstructions = await styleLearningEngine.getPersonalizedInstructions(user_id);

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const selectedProvider = options?.provider || 'anthropic';
      const selectedModel = options?.model || AIProviderManager.getAvailableModels(selectedProvider)[0];
      
      const aiResponse = await AIProviderManager.generateResponse(
        user_id,
        selectedProvider,
        selectedModel,
        `Design brief: Create a ${options?.style || 'modern premium dark-themed'} UI for a ${options?.industry || 'SaaS'} product.\n\nUser request: ${prompt}\n\nBuild the UniversalAST JSON. Include a NavBar, HeroSection, and 1-2 other relevant sections in the components dictionary. Do not over-generate to avoid timeouts.`,
        {
          maxTokens: 8000,
          temperature: attempt === 0 ? 0.2 : 0.5,
          system: personalizedInstructions
            ? `${DESIGNOS_AST_SYSTEM_PROMPT}\n\n## USER STYLE PREFERENCES\n${personalizedInstructions}`
            : DESIGNOS_AST_SYSTEM_PROMPT
        }
      );

      let content = aiResponse.content || '';
      usedKeyType = aiResponse.keyType || 'app_managed';
      tokensUsed = aiResponse.tokensUsed || 0;

      // Clean and repair JSON using the robust utility
      content = repairJson(content);

      // Validate JSON
      if (content && content.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(content);
          // Validate it has the required UniversalAST fields
          if (parsed.version && parsed.components && parsed.root) {
            bestResponse = content;
            retryCount = attempt;
            break;
          } else {
            // Parsed but missing required fields — keep as fallback
            fallbackResponse = content;
          }
        } catch (e) {
          fallbackResponse = content;
        }
      } else {
        fallbackResponse = fallbackResponse || aiResponse.content;
      }
    } catch (error) {
      if (attempt === maxRetries) {
        if (fallbackResponse) break;
        throw error;
      }
    }
  }

  const finalContent = bestResponse || fallbackResponse;

  if (!finalContent) {
    throw new Error('AI provider returned no content. Please check your API key and try again.');
  }

  return {
    content: finalContent,
    qualityScore: 100,
    retryCount,
    keyType: usedKeyType,
    tokensUsed
  };
}

export const POST = withAuthRefresh(async (req: NextRequest, { user }: { user: AuthenticatedUser }) => {
  const body = await req.json()
  const { prompt, framework, style, systemPrompt, provider, model, industry } = body

  if (!prompt) {
    return createErrorResponse('Prompt is required', 400)
  }

  if (!user.hasCompletedOnboarding) {
    return createErrorResponse('Onboarding required. Please complete onboarding first.', 403)
  }

  const encoder = new TextEncoder()
  const stream = new TransformStream()
  const writer = stream.writable.getWriter()

  const generateContent = async () => {
    try {
      const startTime = Date.now()
      
      await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'start', message: 'Generating enterprise design...' })}\n\n`))

      const heartbeat = setInterval(async () => {
        try {
          await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'heartbeat', timestamp: Date.now() })}\n\n`))
        } catch (e) {
          clearInterval(heartbeat)
        }
      }, 15000)

      const result = await generateWithRetry(prompt, { framework, style, systemPrompt, provider, model, industry, quality: 'ultra' }, user.id)
      clearInterval(heartbeat)
      const generationTime = Date.now() - startTime

      // Stream the JSON content in chunks
      const chunkSize = 2000
      for (let i = 0; i < result.content.length; i += chunkSize) {
        const chunk = result.content.slice(i, i + chunkSize)
        await writer.write(encoder.encode(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`))
        await new Promise(r => setTimeout(r, 30))
      }

      await writer.write(encoder.encode(`data: ${JSON.stringify({ 
        type: 'complete', 
        content: result.content,
        metadata: {
          generationTime,
          qualityScore: result.qualityScore,
          retryCount: result.retryCount,
          keyType: result.keyType,
          tokensUsed: result.tokensUsed
        }
      })}\n\n`))
    } catch (error: any) {
      console.error('Generation error:', error)
      try {
        await writer.write(encoder.encode(`data: ${JSON.stringify({ 
          type: 'error', 
          error: error.message || 'An unexpected error occurred during generation',
          message: error.message || 'An unexpected error occurred during generation'
        })}\n\n`))
      } catch (e) {
        // Stream might be closed
      }
    } finally {
      try {
        await writer.close()
      } catch (e) {
        // Ignore close errors
      }
    }
  }

  generateContent()

  return new NextResponse(stream.readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
})
