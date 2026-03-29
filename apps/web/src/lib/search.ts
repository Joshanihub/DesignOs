import { searchClient } from '@algolia/client-search';

// Initialize Algolia client with fallback
let algoliaClient: any = null;
let designsIndex: any = null;
let componentsIndex: any = null;
let templatesIndex: any = null;

try {
  if (process.env.ALGOLIA_APP_ID && process.env.ALGOLIA_ADMIN_API_KEY) {
    algoliaClient = searchClient(
      process.env.ALGOLIA_APP_ID,
      process.env.ALGOLIA_ADMIN_API_KEY!
    );

    // Design gallery index
    designsIndex = {
      search: (query: string, options?: any) => algoliaClient.search({
        requests: [{ indexName: 'designs', query, ...options }]
      }).then((response: any) => response.results[0]),
      getObject: (objectID: string) => algoliaClient.getObject({ indexName: 'designs', objectID }),
      saveObject: (object: any) => algoliaClient.saveObject({ indexName: 'designs', body: object }),
      partialUpdateObject: (object: any) => algoliaClient.partialUpdateObject({ indexName: 'designs', objectID: object.objectID, ...object }),
      deleteObject: (objectID: string) => algoliaClient.deleteObject({ indexName: 'designs', objectID })
    };

    // Components index  
    componentsIndex = {
      search: (query: string, options?: any) => algoliaClient.search({
        requests: [{ indexName: 'components', query, ...options }]
      }).then((response: any) => response.results[0]),
      getObject: (objectID: string) => algoliaClient.getObject({ indexName: 'components', objectID }),
      saveObject: (object: any) => algoliaClient.saveObject({ indexName: 'components', body: object }),
      partialUpdateObject: (object: any) => algoliaClient.partialUpdateObject({ indexName: 'components', objectID: object.objectID, ...object }),
      deleteObject: (objectID: string) => algoliaClient.deleteObject({ indexName: 'components', objectID })
    };

    // Templates index
    templatesIndex = {
      search: (query: string, options?: any) => algoliaClient.search({
        requests: [{ indexName: 'templates', query, ...options }]
      }).then((response: any) => response.results[0]),
      getObject: (objectID: string) => algoliaClient.getObject({ indexName: 'templates', objectID }),
      saveObject: (object: any) => algoliaClient.saveObject({ indexName: 'templates', body: object }),
      partialUpdateObject: (object: any) => algoliaClient.partialUpdateObject({ indexName: 'templates', objectID: object.objectID, ...object }),
      deleteObject: (objectID: string) => algoliaClient.deleteObject({ indexName: 'templates', objectID })
    };
  }
} catch (error) {
  console.warn('Algolia not configured, search functionality will be limited:', error);
}

export interface SearchOptions {
  query?: string;
  filters?: string;
  facets?: string[];
  hitsPerPage?: number;
  page?: number;
  sort?: string;
}

export interface SearchResult {
  hits: any[];
  nbHits: number;
  page: number;
  nbPages: number;
  hitsPerPage: number;
  processingTimeMS: number;
  query: string;
  params: string;
}

export class SearchService {
  // Design gallery search
  static async searchDesigns(options: SearchOptions = {}): Promise<SearchResult> {
    if (!designsIndex) {
      console.warn('Algolia not configured, returning empty search results');
      return {
        hits: [],
        nbHits: 0,
        page: 0,
        nbPages: 0,
        hitsPerPage: options.hitsPerPage || 20,
        processingTimeMS: 0,
        query: options.query || '',
        params: ''
      };
    }

    try {
      const searchParams = {
        query: options.query || '',
        filters: options.filters || '',
        facets: options.facets || ['style', 'framework', 'mode', 'industry'],
        hitsPerPage: options.hitsPerPage || 20,
        page: options.page || 0,
        sort: options.sort || 'default',
      };

      const result = await designsIndex.search(searchParams.query, {
        filters: searchParams.filters,
        facets: searchParams.facets,
        hitsPerPage: searchParams.hitsPerPage,
        page: searchParams.page,
        // Custom ranking based on popularity, recency, and quality score
        optionalFilters: 'popularity > 10, quality_score > 80',
        attributesToHighlight: ['title', 'description'],
        attributesToSnippet: ['description:50'],
        snippetEllipsisText: '...',
      });

      return result;
    } catch (error) {
      console.error('Design search error:', error);
      throw new Error('Failed to search designs');
    }
  }

  // Component library search
  static async searchComponents(options: SearchOptions = {}): Promise<SearchResult> {
    if (!componentsIndex) {
      console.warn('Algolia not configured, returning empty search results');
      return {
        hits: [],
        nbHits: 0,
        page: 0,
        nbPages: 0,
        hitsPerPage: options.hitsPerPage || 20,
        processingTimeMS: 0,
        query: options.query || '',
        params: ''
      };
    }

    try {
      const searchParams = {
        query: options.query || '',
        filters: options.filters || '',
        facets: options.facets || ['category', 'framework', 'complexity'],
        hitsPerPage: options.hitsPerPage || 20,
        page: options.page || 0,
      };

      const result = await componentsIndex.search(searchParams.query, {
        filters: searchParams.filters,
        facets: searchParams.facets,
        hitsPerPage: searchParams.hitsPerPage,
        page: searchParams.page,
        attributesToHighlight: ['name', 'description'],
        attributesToSnippet: ['description:50'],
        snippetEllipsisText: '...',
      });

      return result;
    } catch (error) {
      console.error('Component search error:', error);
      throw new Error('Failed to search components');
    }
  }

  // Template search
  static async searchTemplates(options: SearchOptions = {}): Promise<SearchResult> {
    try {
      const searchParams = {
        query: options.query || '',
        filters: options.filters || '',
        facets: options.facets || ['category', 'industry', 'complexity'],
        hitsPerPage: options.hitsPerPage || 20,
        page: options.page || 0,
      };

      const result = await templatesIndex.search(searchParams.query, {
        filters: searchParams.filters,
        facets: searchParams.facets,
        hitsPerPage: searchParams.hitsPerPage,
        page: searchParams.page,
        attributesToHighlight: ['title', 'description'],
        attributesToSnippet: ['description:50'],
        snippetEllipsisText: '...',
      });

      return result;
    } catch (error) {
      console.error('Template search error:', error);
      throw new Error('Failed to search templates');
    }
  }

  // Index a new design
  static async indexDesign(design: any): Promise<void> {
    try {
      const objectID = design.id;
      
      const indexedDesign = {
        objectID,
        title: design.title,
        description: design.description,
        style: design.style,
        framework: design.framework,
        mode: design.mode,
        industry: design.industry,
        tags: design.tags || [],
        thumbnail: design.thumbnail,
        createdBy: design.createdBy,
        createdAt: design.createdAt,
        updatedAt: design.updatedAt,
        popularity: design.popularity || 0,
        qualityScore: design.qualityScore || 0,
        isPublic: design.isPublic || false,
        likes: design.likes || 0,
        views: design.views || 0,
        forks: design.forks || 0,
        // Add searchable text content
        _tags: [
          design.style,
          design.framework,
          design.mode,
          design.industry,
          ...(design.tags || [])
        ],
      };

      await designsIndex.saveObject(indexedDesign);
    } catch (error) {
      console.error('Index design error:', error);
      throw new Error('Failed to index design');
    }
  }

  // Update a design in the index
  static async updateDesign(designId: string, updates: Partial<any>): Promise<void> {
    try {
      await designsIndex.partialUpdateObject({
        objectID: designId,
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Update design error:', error);
      throw new Error('Failed to update design');
    }
  }

  // Delete a design from the index
  static async deleteDesign(designId: string): Promise<void> {
    try {
      await designsIndex.deleteObject(designId);
    } catch (error) {
      console.error('Delete design error:', error);
      throw new Error('Failed to delete design');
    }
  }

  // Index a component
  static async indexComponent(component: any): Promise<void> {
    try {
      const objectID = component.id;
      
      const indexedComponent = {
        objectID,
        name: component.name,
        description: component.description,
        category: component.category,
        framework: component.framework,
        complexity: component.complexity,
        tags: component.tags || [],
        code: component.code,
        props: component.props || [],
        usage: component.usage || '',
        createdBy: component.createdBy,
        createdAt: component.createdAt,
        updatedAt: component.updatedAt,
        popularity: component.popularity || 0,
        downloads: component.downloads || 0,
        rating: component.rating || 0,
        // Add searchable content
        _tags: [
          component.category,
          component.framework,
          component.complexity,
          ...(component.tags || [])
        ],
      };

      await componentsIndex.saveObject(indexedComponent);
    } catch (error) {
      console.error('Index component error:', error);
      throw new Error('Failed to index component');
    }
  }

  // Get popular designs
  static async getPopularDesigns(limit: number = 10): Promise<any[]> {
    try {
      const result = await designsIndex.search('', {
        hitsPerPage: limit,
        sort: 'popularity_desc',
        filters: 'isPublic = true',
      });

      return result.hits;
    } catch (error) {
      console.error('Get popular designs error:', error);
      return [];
    }
  }

  // Get recent designs
  static async getRecentDesigns(limit: number = 10): Promise<any[]> {
    try {
      const result = await designsIndex.search('', {
        hitsPerPage: limit,
        sort: 'created_at_desc',
        filters: 'isPublic = true',
      });

      return result.hits;
    } catch (error) {
      console.error('Get recent designs error:', error);
      return [];
    }
  }

  // Get related designs
  static async getRelatedDesigns(designId: string, limit: number = 5): Promise<any[]> {
    try {
      // First get the design to find similar ones
      const design = await designsIndex.getObject(designId);
      
      // Search for designs with similar attributes
      const filters = [
        `style:${design.style}`,
        `framework:${design.framework}`,
        `mode:${design.mode}`,
        `industry:${design.industry}`,
      ].join(' OR ');

      const result = await designsIndex.search('', {
        hitsPerPage: limit + 1, // +1 to exclude the original design
        filters: `${filters} AND NOT objectID:${designId}`,
        optionalFilters: `popularity > 5`,
      });

      return result.hits.slice(0, limit);
    } catch (error) {
      console.error('Get related designs error:', error);
      return [];
    }
  }

  // Search suggestions
  static async getSearchSuggestions(query: string, type: 'designs' | 'components' | 'templates' = 'designs'): Promise<string[]> {
    try {
      const index = type === 'designs' ? designsIndex : type === 'components' ? componentsIndex : templatesIndex;
      
      const result = await index.search(query, {
        hitsPerPage: 5,
        attributesToRetrieve: ['title', 'name'],
        attributesToHighlight: ['title', 'name'],
      });

      return result.hits.map((hit: any) => {
        const highlighted = hit._highlightResult?.title || hit._highlightResult?.name;
        return highlighted?.value || hit.title || hit.name || '';
      });
    } catch (error) {
      console.error('Get search suggestions error:', error);
      return [];
    }
  }

  // Analytics - get search analytics
  static async getSearchAnalytics(period: 'day' | 'week' | 'month' = 'week'): Promise<any> {
    try {
      // This would typically use Algolia's analytics API
      // For now, return a placeholder
      return {
        period,
        topQueries: [],
        popularFilters: [],
        searchCount: 0,
        clickThroughRate: 0,
      };
    } catch (error) {
      console.error('Get search analytics error:', error);
      return null;
    }
  }

  // Health check
  static async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; latency: number }> {
    const start = Date.now();
    try {
      if (!designsIndex) {
        return { status: 'unhealthy', latency: Date.now() - start };
      }
      
      await designsIndex.search('');
      const latency = Date.now() - start;
      return { status: 'healthy', latency };
    } catch (error) {
      return { status: 'unhealthy', latency: Date.now() - start };
    }
  }
}
