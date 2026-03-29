import { Anthropic } from '@anthropic-ai/sdk';

interface GenerationContext {
  prompt: string;
  designType?: string;
  industry?: string;
  aesthetic?: string;
  colorDirection?: string;
  technicalConstraints?: string[];
}

interface GenerationResult {
  success: boolean;
  html?: string;
  metadata?: {
    title: string;
    description: string;
    tags: string[];
    framework: string;
    score: number;
  };
  score?: number;
  suggestions?: string[];
  tools_used?: string[];
  execution_time?: number;
}

export class DesignGenerationSkill {
  private anthropic: Anthropic;

  constructor() {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || '',
    });
  }

  async generate(context: GenerationContext): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      const enrichedContext = this.enrichContext(context);
      const prompt = this.buildPrompt(enrichedContext);

      const response = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const html = this.extractHTML(response.content[0].type === 'text' ? response.content[0].text : '');
      const score = await this.calculateQualityScore(html);

      const result: GenerationResult = {
        success: true,
        html,
        metadata: {
          title: this.extractTitle(html),
          description: this.extractDescription(html),
          tags: this.generateTags(enrichedContext),
          framework: 'html',
          score,
        },
        score,
        suggestions: this.generateSuggestions(score, html),
        tools_used: [],
        execution_time: Date.now() - startTime,
      };

      return result;
    } catch (error) {
      return {
        success: false,
        suggestions: [`Error: ${error instanceof Error ? error.message : 'Unknown error'}`],
        execution_time: Date.now() - startTime,
      };
    }
  }

  private enrichContext(context: GenerationContext): GenerationContext {
    return {
      ...context,
      colorDirection: context.colorDirection || 'dark with gold accents',
      designType: context.designType || this.inferDesignType(context.prompt),
      industry: context.industry || this.inferIndustry(context.prompt),
      aesthetic: context.aesthetic || this.inferAesthetic(context.prompt),
    };
  }

  private buildPrompt(context: GenerationContext): string {
    return `
You are a senior designer creating a production-quality HTML design for DesignOS.

REQUIREMENTS:
- Design Type: ${context.designType}
- Industry: ${context.industry}
- Aesthetic: ${context.aesthetic}
- Color Scheme: ${context.colorDirection} (following DesignOS dark theme with gold accents)
- Technical Constraints: ${context.technicalConstraints?.join(', ') || 'none'}

DESIGNOS STANDARDS:
- Use CSS custom properties: --dark, --dark2, --mid, --gold, --gold-light, --text, --text-muted, --border
- Dark backgrounds with gold accents
- Responsive design (320px to 2560px)
- Semantic HTML5 structure
- Smooth animations and hover states
- All interactive elements must be functional
- No Lorem Ipsum - use real content

QUALITY REQUIREMENTS:
- Typography: Clear hierarchy, distinctive fonts
- Layout: Creative composition, visual interest
- Color: Cohesive palette, proper contrast
- Animation: Smooth entrances, meaningful interactions
- Interactivity: Working buttons, forms, navigation
- Code Quality: Clean, semantic, maintainable

Generate a complete, single HTML file with embedded CSS and JavaScript that meets all requirements. Focus on creating a professional, modern design that showcases advanced web development capabilities.

User request: ${context.prompt}
`;
  }

  private extractHTML(text: string): string {
    const htmlMatch = text.match(/```html\n([\s\S]*?)\n```/) || text.match(/<html[\s\S]*<\/html>/);
    return htmlMatch ? htmlMatch[1] || htmlMatch[0] : text;
  }

  private async calculateQualityScore(html: string): Promise<number> {
    let score = 0;
    const maxScore = 100;

    // Typography (15 points)
    if (html.includes('<h1>') && html.includes('<h2>')) score += 5;
    if (html.includes('font-family') || html.includes('font')) score += 5;
    if (html.includes('font-size') || html.includes('text-size')) score += 5;

    // Layout (15 points)
    if (html.includes('display: flex') || html.includes('display: grid')) score += 5;
    if (html.includes('position:') || html.includes('layout')) score += 5;
    if (html.includes('width:') && html.includes('height:')) score += 5;

    // Color (15 points)
    if (html.includes('--gold') || html.includes('gold')) score += 5;
    if (html.includes('--dark') || html.includes('background')) score += 5;
    if (html.includes('color:') && html.includes('background-color')) score += 5;

    // Animation (15 points)
    if (html.includes('transition') || html.includes('animation')) score += 8;
    if (html.includes(':hover') || html.includes('transform')) score += 7;

    // Interactivity (15 points)
    if (html.includes('<button') || html.includes('onclick')) score += 5;
    if (html.includes('<form') || html.includes('input')) score += 5;
    if (html.includes('addEventListener') || html.includes('event')) score += 5;

    // Responsiveness (15 points)
    if (html.includes('@media') || html.includes('responsive')) score += 8;
    if (html.includes('max-width') || html.includes('min-width')) score += 7;

    // Code Quality (10 points)
    if (html.includes('<!DOCTYPE html>') && html.includes('<html')) score += 5;
    if (html.includes('<head>') && html.includes('<body>')) score += 5;

    return Math.min(score, maxScore);
  }

  private extractTitle(html: string): string {
    const titleMatch = html.match(/<title>(.*?)<\/title>/);
    return titleMatch ? titleMatch[1] : 'Generated Design';
  }

  private extractDescription(html: string): string {
    const descMatch = html.match(/<meta name="description" content="(.*?)"/);
    return descMatch ? descMatch[1] : 'Generated by DesignOS Agent';
  }

  private generateTags(context: GenerationContext): string[] {
    const tags = [context.designType || 'web-design', context.industry || 'general'];
    if (context.aesthetic) tags.push(context.aesthetic);
    tags.push('designos', 'dark-theme', 'responsive');
    return tags;
  }

  private generateSuggestions(score: number, html: string): string[] {
    const suggestions = [];
    if (score < 80) {
      suggestions.push('Consider adding more sophisticated animations');
    }
    if (!html.includes('--gold')) {
      suggestions.push('Add DesignOS gold accent colors');
    }
    if (!html.includes('@media')) {
      suggestions.push('Implement responsive design breakpoints');
    }
    return suggestions;
  }

  private inferDesignType(prompt: string): string {
    const types = {
      landing: ['landing', 'homepage', 'front page', 'home'],
      dashboard: ['dashboard', 'admin', 'panel', 'control'],
      portfolio: ['portfolio', 'gallery', 'showcase', 'work'],
      ecommerce: ['shop', 'store', 'product', 'buy', 'cart'],
      blog: ['blog', 'article', 'post', 'news'],
    };

    for (const [type, keywords] of Object.entries(types)) {
      if (keywords.some(keyword => prompt.toLowerCase().includes(keyword))) {
        return type;
      }
    }
    return 'landing';
  }

  private inferIndustry(prompt: string): string {
    const industries = {
      tech: ['tech', 'software', 'app', 'startup'],
      finance: ['finance', 'bank', 'investment', 'money'],
      healthcare: ['health', 'medical', 'doctor', 'hospital'],
      creative: ['design', 'art', 'creative', 'agency'],
      education: ['education', 'school', 'course', 'learn'],
    };

    for (const [industry, keywords] of Object.entries(industries)) {
      if (keywords.some(keyword => prompt.toLowerCase().includes(keyword))) {
        return industry;
      }
    }
    return 'general';
  }

  private inferAesthetic(prompt: string): string {
    const aesthetics = {
      modern: ['modern', 'contemporary', 'clean', 'minimal'],
      bold: ['bold', 'strong', 'vibrant', 'dynamic'],
      elegant: ['elegant', 'sophisticated', 'luxury', 'premium'],
      playful: ['playful', 'fun', 'colorful', 'creative'],
    };

    for (const [aesthetic, keywords] of Object.entries(aesthetics)) {
      if (keywords.some(keyword => prompt.toLowerCase().includes(keyword))) {
        return aesthetic;
      }
    }
    return 'modern';
  }
}
