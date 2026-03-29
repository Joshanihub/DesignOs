export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
  publishedDate?: string;
}

export interface WebSearchOptions {
  query: string;
  limit?: number;
  safeSearch?: 'off' | 'moderate' | 'strict';
  includeImages?: boolean;
  timeRange?: 'day' | 'week' | 'month' | 'year';
}

export class WebSearchTool {
  private apiKey: string;
  private baseUrl = 'https://api.tavily.com';

  constructor() {
    this.apiKey = process.env.TAVILY_API_KEY || '';
  }

  async search(options: WebSearchOptions): Promise<WebSearchResult[]> {
    if (!this.apiKey) {
      throw new Error('Tavily API key is required');
    }

    const requestBody = {
      api_key: this.apiKey,
      query: options.query,
      search_depth: 'basic',
      include_answer: true,
      include_raw_content: false,
      max_results: options.limit || 10,
      include_images: options.includeImages || false,
      include_domains: [],
      exclude_domains: [],
    };

    try {
      const response = await fetch(`${this.baseUrl}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Tavily API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      return data.results?.map((result: any) => ({
        title: result.title || '',
        url: result.url || '',
        snippet: result.content || '',
        publishedDate: result.published_date,
      })) || [];
    } catch (error) {
      console.error('Web search failed:', error);
      throw new Error(`Web search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async searchForDesignInspiration(query: string): Promise<WebSearchResult[]> {
    const enhancedQuery = `${query} design inspiration UI UX modern dark theme`;
    
    return this.search({
      query: enhancedQuery,
      limit: 8,
      safeSearch: 'moderate',
      includeImages: true,
    });
  }

  async searchForBestPractices(topic: string): Promise<WebSearchResult[]> {
    const enhancedQuery = `${topic} best practices 2024 web development accessibility`;
    
    return this.search({
      query: enhancedQuery,
      limit: 6,
      safeSearch: 'moderate',
    });
  }

  async searchForCompetitors(industry: string): Promise<WebSearchResult[]> {
    const enhancedQuery = `best ${industry} websites examples design portfolio`;
    
    return this.search({
      query: enhancedQuery,
      limit: 10,
      safeSearch: 'moderate',
    });
  }
}
