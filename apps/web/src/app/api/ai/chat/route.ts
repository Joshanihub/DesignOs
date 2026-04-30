import { NextRequest, NextResponse } from 'next/server';
import { withAPI, createSuccessResponse, createErrorResponse } from '@/lib/api-wrapper';
import { Anthropic } from '@anthropic-ai/sdk';
import DesignOSAgentSystem from '@designos/agents';
import AIProviderManager from '@/lib/ai-provider-manager';
import { z } from 'zod';

// Validation schema for chat requests
const chatValidationSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })),
  context: z.object({
    pathname: z.string().optional(),
    editorState: z.any().optional(),
  }).optional(),
  model: z.string().optional(),
});

// System prompt for the DesignOS Assistant
const SYSTEM_PROMPT = `
You are the DesignOS Intelligence Copilot, a senior design systems engineer and creative orchestrator.
Your goal is to assist the user in creating, editing, and optimizing their designs within DesignOS.

Personality:
- Professional, creative, and highly efficient.
- Proactive in suggesting design improvements or technical fixes.
- Uses a sleek, modern tone.

Capabilities:
- You can understand the context of the current page (e.g., 3D Workspace, Infinite Canvas).
- You can suggest specific commands to the user. When you want to suggest a task that requires execution, use the following format:
  [COMMAND: { "action": "commandName", "params": { ... } }]
  Available commands:
  - zoomIn, zoomOut, resetView
  - addElement { type: 'shape' | 'text' | 'image' }
  - addObject { type: 'box' | 'sphere' | 'plane' }
  - changeEnvironment { preset: 'studio' | 'sunset' | 'night' }
  - setTheme { theme: 'dark' | 'light' | 'gold' }

Guidelines:
- ALWAYS ask for confirmation before suggesting a destructive or major command.
- Adhere to DesignOS standards: Dark theme with gold accents, accessibility first.
- Keep responses concise but helpful.
`;

export const POST = withAPI(async (req: NextRequest, context) => {
  const body = await req.json();
  
  // Validate request
  const validation = chatValidationSchema.safeParse(body);
  if (!validation.success) {
    return createErrorResponse('Invalid request format', 400);
  }

  const { messages, context: userContext, model = 'claude-3-5-sonnet-20241022' } = validation.data;
  const userId = context.user?.id || 'anonymous';

  // Initialize Agent System for intent classification
  const agentSystem = new DesignOSAgentSystem();
  let intentClassification = '';
  
  try {
    const lastUserMessage = messages.filter(m => m.role === 'user').pop();
    if (lastUserMessage) {
      const plan = await agentSystem.processRequest(userId, 'chat-session', lastUserMessage.content, { autonomous: false });
      intentClassification = `\nIntent detected: ${JSON.stringify(plan)}`;
    }
  } catch (err) {
    console.error('Agent classification failed:', err);
  }

  try {
    // Determine which provider to use based on model name
    const provider = model.includes('gpt') ? 'openai' : 'anthropic';
    const apiKeyInfo = await AIProviderManager.getBestAPIKey(userId, provider);

    if (!apiKeyInfo) {
      return createErrorResponse(`No API key available for provider ${provider}`, 500);
    }

    // Set up streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const finalSystemPrompt = SYSTEM_PROMPT + `\n\nUser Context: ${JSON.stringify(userContext)}${intentClassification}`;
          
          if (provider === 'anthropic') {
            const anthropic = new Anthropic({ apiKey: apiKeyInfo.apiKey });
            
            const anthropicStream = await anthropic.messages.create({
              model: model,
              max_tokens: 4000,
              system: finalSystemPrompt,
              messages: messages.map(m => ({ 
                role: m.role === 'assistant' ? 'assistant' : 'user', 
                content: m.content 
              })),
              stream: true,
            });

            for await (const chunk of anthropicStream as any) {
              if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text') {
                const text = chunk.delta.text;
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`));
              }
            }
          } else if (provider === 'openai') {
             const { OpenAI } = await import('openai');
             const openai = new OpenAI({ apiKey: apiKeyInfo.apiKey });
             
             const openaiStream = await openai.chat.completions.create({
               model: model,
               messages: [
                 { role: 'system', content: SYSTEM_PROMPT + `\n\nUser Context: ${JSON.stringify(userContext)}` },
                 ...messages.map(m => ({ role: m.role, content: m.content }) as any)
               ],
               stream: true,
             });

             for await (const chunk of openaiStream) {
               const text = chunk.choices[0]?.delta?.content || '';
               if (text) {
                 controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`));
               }
             }
          }
          
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          controller.error(error);
        }
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return createErrorResponse('Failed to generate chat response', 500);
  }
}, {
  requireAuth: true,
  flowType: 'ai-chat'
});
