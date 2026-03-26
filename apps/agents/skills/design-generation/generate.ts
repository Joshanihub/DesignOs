import { Anthropic } from '@anthropic-ai/sdk';
import { z } from 'zod';

const DesignGenerationInputSchema = z.object({
  prompt: z.string().min(10),
  mode: z.enum(['landing-page', 'dashboard', 'portfolio', 'mobile-app', 'component']),
  style: z.string(),
  framework: z.enum(['html', 'react', 'vue', 'angular', 'svelte']),
  industry: z.string().optional(),
  colorTheme: z.string().optional(),
  brandKit: z.object({
    colors: z.array(z.string()).optional(),
    fonts: z.array(z.string()).optional(),
    logo: z.string().optional()
  }).optional(),
  constraints: z.object({
    maxWidth: z.number().optional(),
    loadTime: z.number().optional(),
    accessibility: z.boolean().optional()
  }).optional()
});

const DesignGenerationOutputSchema = z.object({
  design: z.object({
    html: z.string(),
    css: z.string(),
    framework: z.string(),
    assets: z.array(z.object({
      type: z.string(),
      url: z.string(),
      description: z.string()
    }))
  }),
  metadata: z.object({
    qualityScore: z.number().min(0).max(100),
    accessibilityScore: z.number().min(0).max(100),
    performanceScore: z.number().min(0).max(100),
    originalityScore: z.number().min(0).max(100)
  }),
  reasoning: z.string()
});

export class DesignGenerationSkill {
  private anthropic: Anthropic;
  private qualityThreshold = 80;
  private maxRetries = 3;

  constructor(apiKey: string) {
    this.anthropic = new Anthropic({ apiKey });
  }

  async generate(input: unknown): Promise<z.infer<typeof DesignGenerationOutputSchema>> {
    const validatedInput = DesignGenerationInputSchema.parse(input);
    
    let attempt = 0;
    let lastError: Error | null = null;

    while (attempt < this.maxRetries) {
      try {
        const result = await this.attemptGeneration(validatedInput, attempt);
        const qualityScore = this.calculateQualityScore(result);
        
        if (qualityScore >= this.qualityThreshold) {
          return {
            ...result,
            metadata: {
              ...result.metadata,
              qualityScore
            }
          };
        }
        
        throw new Error(`Quality score ${qualityScore} below threshold ${this.qualityThreshold}`);
      } catch (error) {
        lastError = error as Error;
        attempt++;
        
        if (attempt < this.maxRetries) {
          validatedInput.prompt = this.refinePrompt(validatedInput.prompt, error as Error);
        }
      }
    }

    throw new Error(`Generation failed after ${this.maxRetries} attempts. Last error: ${lastError?.message}`);
  }

  private async attemptGeneration(input: z.infer<typeof DesignGenerationInputSchema>, attempt: number) {
    const systemPrompt = this.buildSystemPrompt(attempt);
    const userPrompt = this.buildUserPrompt(input);

    const response = await this.anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic');
    }

    return this.parseResponse(content.text);
  }

  private buildSystemPrompt(attempt: number): string {
    const basePrompt = `
You are a senior frontend designer with 10 years of experience creating production-ready designs.
You must follow these design principles:

Gestalt Laws: Use proximity, similarity, continuity, closure, and figure-ground intentionally
Visual Hierarchy: Apply F-pattern and Z-pattern reading flows
8pt Grid System: All spacing must be multiples of 8px (4, 8, 16, 24, 32, 48, 64, 96)
Color Theory: Follow 60/30/10 rule (dominant/secondary/accent)
Typography Scale: Use Major Third (1.250) or Perfect Fourth (1.333) modular scale
Contrast Ratios: WCAG 2.2 AA minimum (4.5:1 text, 3:1 UI)
Fitts' Law: Interactive targets minimum 44x44px
Miller's Law: Limit navigation to 5-9 items max
Hick's Law: Use progressive disclosure
Jakob's Law: Use familiar patterns
Motion Design: Apply Disney 12 Principles
Emotional Design: Address visceral, behavioral, reflective layers

Technical Requirements:
- Semantic HTML5 structure
- CSS custom properties for theming
- Responsive design with mobile-first approach
- Accessibility compliance (WCAG 2.2 AA)
- Performance optimized (sub-2s load time)
- Clean, maintainable code

Quality Standards:
- Every design must score 80+/100 on quality rubric
- No AI slop - each design must feel human-crafted
- Original and creative, not cookie-cutter templates
- Contextually appropriate for the industry
- Technically sound and production-ready

You must respond with a JSON object containing:
1. design: { html, css, framework, assets }
2. metadata: { accessibilityScore, performanceScore, originalityScore }
3. reasoning: Explanation of design decisions
`;

    if (attempt > 0) {
      return basePrompt + `\n\nThis is attempt ${attempt + 1}. Previous attempt failed. Focus on improving quality and addressing any issues.`;
    }

    return basePrompt;
  }

  private buildUserPrompt(input: z.infer<typeof DesignGenerationInputSchema>): string {
    return `
Generate a ${input.mode} design with the following specifications:

Prompt: ${input.prompt}
Style: ${input.style}
Framework: ${input.framework}
Industry: ${input.industry || 'General'}
Color Theme: ${input.colorTheme || 'Auto'}

${input.brandKit ? `
Brand Kit:
- Colors: ${input.brandKit.colors?.join(', ') || 'Not specified'}
- Fonts: ${input.brandKit.fonts?.join(', ') || 'Not specified'}
- Logo: ${input.brandKit.logo || 'Not specified'}
` : ''}

${input.constraints ? `
Constraints:
- Max Width: ${input.constraints.maxWidth || 'Not specified'}
- Load Time: ${input.constraints.loadTime || 'Not specified'}s
- Accessibility Required: ${input.constraints.accessibility || 'Yes'}
` : ''}

Create a complete, production-ready design that demonstrates senior-level expertise.
Focus on visual hierarchy, user experience, and technical excellence.
The design should be original, creative, and contextually appropriate.
`;
  }

  private parseResponse(responseText: string): Omit<z.infer<typeof DesignGenerationOutputSchema>, 'metadata'> & { 
    metadata: Omit<z.infer<typeof DesignGenerationOutputSchema>['metadata'], 'qualityScore'>
  } {
    try {
      const parsed = JSON.parse(responseText);
      
      // Validate response structure
      if (!parsed.design || !parsed.metadata || !parsed.reasoning) {
        throw new Error('Invalid response structure');
      }

      return parsed;
    } catch (error) {
      throw new Error(`Failed to parse response: ${error}`);
    }
  }

  private calculateQualityScore(result: any): number {
    let score = 0;
    const weights = {
      visualAppeal: 25,
      usability: 20,
      technicalQuality: 20,
      originality: 15,
      brandConsistency: 10,
      contextRelevance: 10
    };

    // Visual appeal assessment
    score += this.assessVisualAppeal(result.design) * (weights.visualAppeal / 100);
    
    // Usability assessment
    score += this.assessUsability(result.design) * (weights.usability / 100);
    
    // Technical quality assessment
    score += result.metadata.accessibilityScore * (weights.technicalQuality / 100);
    score += result.metadata.performanceScore * (weights.technicalQuality / 100);
    
    // Originality assessment
    score += result.metadata.originalityScore * (weights.originality / 100);
    
    // Brand consistency assessment
    score += this.assessBrandConsistency(result.design) * (weights.brandConsistency / 100);
    
    // Context relevance assessment
    score += this.assessContextRelevance(result.design) * (weights.contextRelevance / 100);

    return Math.round(score);
  }

  private assessVisualAppeal(design: any): number {
    // Implement visual appeal assessment logic
    // Check for visual hierarchy, balance, color harmony, etc.
    return 85; // Placeholder
  }

  private assessUsability(design: any): number {
    // Implement usability assessment logic
    // Check for navigation clarity, interaction patterns, etc.
    return 85; // Placeholder
  }

  private assessBrandConsistency(design: any): number {
    // Implement brand consistency assessment logic
    // Check for consistent use of brand elements
    return 85; // Placeholder
  }

  private assessContextRelevance(design: any): number {
    // Implement context relevance assessment logic
    // Check for industry and audience appropriateness
    return 85; // Placeholder
  }

  private refinePrompt(originalPrompt: string, error: Error): string {
    return `${originalPrompt}

Previous attempt failed with: ${error.message}

Please improve:
1. Visual hierarchy and design principles
2. Code quality and accessibility
3. Originality and creativity
4. Technical implementation
5. Overall quality to achieve 80+/100 score

Focus on creating a senior-level, production-ready design that demonstrates expertise.`;
  }
}
