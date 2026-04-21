import { Anthropic } from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { prisma } from '@/lib/prisma'

export type AIProviderType = 'anthropic' | 'openai' | 'google'

export interface BriefRequest {
  prompt: string
  context?: string
  provider?: AIProviderType
  model?: string
}

export interface DesignBrief {
  title: string
  overview: string
  targetAudience: string
  brandPersonality: string[]
  keyRequirements: string[]
  suggestedStyles: string[]
  constraints: string[]
  deliverables: string[]
}

export class BriefIntelligence {
  private static instance: BriefIntelligence

  static getInstance(): BriefIntelligence {
    if (!BriefIntelligence.instance) {
      BriefIntelligence.instance = new BriefIntelligence()
    }
    return BriefIntelligence.instance
  }

  async generateBrief(req: BriefRequest): Promise<DesignBrief> {
    const provider = req.provider || 'anthropic'
    
    // Orchestrate based on selected provider
    switch (provider) {
      case 'openai':
        return this.generateWithOpenAI(req)
      case 'anthropic':
      default:
        return this.generateWithAnthropic(req)
    }
  }

  private async generateWithAnthropic(req: BriefRequest): Promise<DesignBrief> {
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY!,
    })

    const msg = await anthropic.messages.create({
      model: req.model || 'claude-3-5-sonnet-20240620',
      max_tokens: 2000,
      temperature: 0.7,
      system: `You are a professional Creative Director. Your task is to generate a comprehensive, structured Design Brief from a user's short prompt. 
      Output MUST be valid JSON matching this structure:
      {
        "title": string,
        "overview": string,
        "targetAudience": string,
        "brandPersonality": string[],
        "keyRequirements": string[],
        "suggestedStyles": string[],
        "constraints": string[],
        "deliverables": string[]
      }`,
      messages: [
        {
          role: 'user',
          content: `Generate a detailed design brief for: ${req.prompt}${req.context ? `\nContext: ${req.context}` : ''}`
        }
      ]
    })

    const content = msg.content[0].type === 'text' ? msg.content[0].text : ''
    return JSON.parse(content) as DesignBrief
  }

  private async generateWithOpenAI(req: BriefRequest): Promise<DesignBrief> {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY!,
    })

    const completion = await openai.chat.completions.create({
      model: req.model || 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a professional Creative Director. Generate a structured JSON Design Brief.'
        },
        {
          role: 'user',
          content: `Generate a detailed design brief for: ${req.prompt}${req.context ? `\nContext: ${req.context}` : ''}`
        }
      ],
      response_format: { type: 'json_object' }
    })

    const content = completion.choices[0].message.content || '{}'
    return JSON.parse(content) as DesignBrief
  }
}

export const briefIntelligence = BriefIntelligence.getInstance()
