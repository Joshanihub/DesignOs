import { z } from 'zod';

const WebSearchInputSchema = z.object({
  query: z.string().min(1),
  maxResults: z.number().min(1).max(20).default(5),
  timeRange: z.enum(['day', 'week', 'month', 'year', 'all']).default('all'),
  includeImages: z.boolean().default(false),
  domain: z.string().optional()
});

const WebSearchOutputSchema = z.object({
  results: z.array(z.object({
    title: z.string(),
    url: z.string(),
    snippet: z.string(),
    publishedDate: z.string().optional(),
    image: z.string().optional()
  })),
  totalResults: z.number(),
  searchTime: z.number(),
  query: z.string()
});

export class WebSearchTool {
  private apiKey: string;
  private baseUrl = 'https://api.tavily.com';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async search(input: unknown): Promise<z.infer<typeof WebSearchOutputSchema>> {
    const validatedInput = WebSearchInputSchema.parse(input);
    
    const requestBody = {
      api_key: this.apiKey,
      query: validatedInput.query,
      max_results: validatedInput.maxResults,
      days: validatedInput.timeRange === 'all' ? undefined : this.getTimeRangeDays(validatedInput.timeRange) || undefined,
      include_images: validatedInput.includeImages,
      include_raw_content: false,
      include_domains: validatedInput.domain ? [validatedInput.domain] : undefined
    };

    const startTime = Date.now();

    try {
      const response = await fetch(`${this.baseUrl}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Search API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const searchTime = Date.now() - startTime;

      return {
        results: data.results || [],
        totalResults: data.results?.length || 0,
        searchTime: searchTime / 1000,
        query: validatedInput.query
      };
    } catch (error) {
      throw new Error(`Web search failed: ${error}`);
    }
  }

  private getTimeRangeDays(timeRange: string): number {
    switch (timeRange) {
      case 'day': return 1;
      case 'week': return 7;
      case 'month': return 30;
      case 'year': return 365;
      default: return undefined;
    }
  }

  async searchDesignTrends(industry?: string): Promise<z.infer<typeof WebSearchOutputSchema>> {
    const query = industry 
      ? `web design trends 2024 ${industry} modern UI UX`
      : 'web design trends 2024 modern UI UX best practices';
    
    return this.search({
      query,
      maxResults: 10,
      timeRange: 'month',
      includeImages: true
    });
  }

  async searchColorPalettes(style: string): Promise<z.infer<typeof WebSearchOutputSchema>> {
    const query = `${style} color palette design 2024 modern`;
    
    return this.search({
      query,
      maxResults: 8,
      timeRange: 'year',
      includeImages: true
    });
  }

  async searchTypographyTrends(): Promise<z.infer<typeof WebSearchOutputSchema>> {
    return this.search({
      query: 'web typography trends 2024 font pairing modern design',
      maxResults: 8,
      timeRange: 'year',
      includeImages: false
    });
  }

  async searchLayoutPatterns(mode: string): Promise<z.infer<typeof WebSearchOutputSchema>> {
    return this.search({
      query: `${mode} layout patterns UI design best practices 2024`,
      maxResults: 8,
      timeRange: 'year',
      includeImages: true
    });
  }

  async searchComponentInspiration(component: string, style?: string): Promise<z.infer<typeof WebSearchOutputSchema>> {
    const query = style 
      ? `${component} design inspiration ${style} modern UI`
      : `${component} design inspiration modern UI component`;
    
    return this.search({
      query,
      maxResults: 10,
      timeRange: 'month',
      includeImages: true
    });
  }

  async searchCompetitorAnalysis(website: string): Promise<z.infer<typeof WebSearchOutputSchema>> {
    return this.search({
      query: `site:${website} design analysis UI UX strengths weaknesses`,
      maxResults: 5,
      timeRange: 'year',
      includeImages: false,
      domain: website
    });
  }

  async searchAccessibilityGuidelines(): Promise<z.infer<typeof WebSearchOutputSchema>> {
    return this.search({
      query: 'WCAG 2.2 accessibility guidelines web design 2024 best practices',
      maxResults: 8,
      timeRange: 'year',
      includeImages: false
    });
  }

  async searchPerformanceOptimization(): Promise<z.infer<typeof WebSearchOutputSchema>> {
    return this.search({
      query: 'web performance optimization 2024 Core Web Vitals best practices',
      maxResults: 8,
      timeRange: 'year',
      includeImages: false
    });
  }
}
