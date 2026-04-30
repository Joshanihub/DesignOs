/**
 * DesignOS AI Brief Generator
 * 
 * Transforms simple user prompts into comprehensive professional design briefs.
 * This expands context for the primary generation engine.
 */

import { styleLearningEngine } from './style-learning-engine';

export interface DesignBrief {
  id: string;
  originalPrompt: string;
  expandedPrompt: string;
  targetAudience: string;
  brandVoice: string;
  suggestedColors: string[];
  designDirection: string;
  technicalRequirements: string[];
  complexity: 'minimal' | 'balanced' | 'detailed';
}

export class AIBriefGenerator {
  /**
   * Generates a structural brief from a prompt, optionally incorporating user Style DNA
   */
  async generateBrief(userId: string, prompt: string): Promise<DesignBrief> {
    console.log(`[AIBriefGenerator] Generating brief for: ${prompt.substring(0, 30)}...`);

    // 1. Fetch User Style DNA for personalization
    const dnaInstructions = await styleLearningEngine.getPersonalizedInstructions(userId);

    // 2. Logic to expand the prompt (In a real scenario, this would call an LLM)
    // For now, we use an intelligent rule-based expansion
    const brief = this.analyzePrompt(prompt, dnaInstructions);

    return brief;
  }

  private analyzePrompt(prompt: string, dna: string): DesignBrief {
    const lowerPrompt = prompt.toLowerCase();
    
    // Default values
    let targetAudience = 'General users';
    let brandVoice = 'Professional and modern';
    let complexity: 'minimal' | 'balanced' | 'detailed' = 'balanced';
    let suggestedColors = ['#0a0a0a', '#f5c518']; // DesignOS Midnight & Gold

    // Simple keyword-based extraction
    if (lowerPrompt.includes('business') || lowerPrompt.includes('corporate')) {
      targetAudience = 'Stakeholders and professional clients';
      brandVoice = 'Authoritative yet accessible';
      suggestedColors = ['#1e3a8a', '#f8fafc']; // Corporate Blue/White
    } else if (lowerPrompt.includes('creative') || lowerPrompt.includes('portfolio')) {
      targetAudience = 'Creatives and recruiters';
      brandVoice = 'Bold and expressive';
      complexity = 'detailed';
    } else if (lowerPrompt.includes('minimal') || lowerPrompt.includes('clean')) {
      complexity = 'minimal';
      brandVoice = 'Understated and sleek';
    }

    // Compose expanded prompt
    const expandedPrompt = `
      Create a ${complexity} design based on: "${prompt}".
      Target Audience: ${targetAudience}.
      Brand Voice: ${brandVoice}.
      Visual Aesthetics: ${dna ? `Adhere to learned user styles: ${dna}` : 'Use contemporary design standards'}.
      Primary Palette: ${suggestedColors.join(', ')}.
    `.trim();

    return {
      id: Math.random().toString(36).substring(7),
      originalPrompt: prompt,
      expandedPrompt,
      targetAudience,
      brandVoice,
      suggestedColors,
      designDirection: `A ${complexity} approach emphasizing ${brandVoice.toLowerCase()} attributes.`,
      technicalRequirements: [
        'Responsive layout support',
        'WCAG AA color contrast',
        'Semantic HTML5 structure'
      ],
      complexity
    };
  }
}

export const aiBriefGenerator = new AIBriefGenerator();
