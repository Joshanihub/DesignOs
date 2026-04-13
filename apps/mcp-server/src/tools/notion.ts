import { z } from 'zod';

const notionSchema = z.object({
  accessToken: z.string().optional(),
  databaseId: z.string().optional(),
  pageId: z.string().optional(),
});

export class NotionIntegration {
  private accessToken: string;
  private apiVersion: string = '2022-06-28';

  constructor() {
    this.accessToken = process.env.NOTION_ACCESS_TOKEN || '';
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `https://api.notion.com/v1${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Notion-Version': this.apiVersion,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Notion API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async getPages(args: any) {
    const { databaseId } = args;
    
    if (!databaseId) {
      throw new Error('Database ID is required');
    }

    const response = await this.makeRequest(`/databases/${databaseId}/query`, {
      method: 'POST',
      body: JSON.stringify({
        page_size: 50,
        sorts: [
          {
            property: 'created_time',
            direction: 'descending',
          },
        ],
      }),
    });

    return {
      pages: response.results,
      hasMore: response.has_more,
      nextCursor: response.next_cursor,
    };
  }

  async createPage(args: any) {
    const { parent, properties, children } = args;

    const response = await this.makeRequest('/pages', {
      method: 'POST',
      body: JSON.stringify({
        parent,
        properties,
        children: children || [],
      }),
    });

    return response;
  }

  async updatePage(args: any) {
    const { pageId, properties, archived = false } = args;

    const response = await this.makeRequest(`/pages/${pageId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        properties,
        archived,
      }),
    });

    return response;
  }

  async getPage(args: z.infer<typeof notionSchema>) {
    const { pageId } = args;
    
    if (!pageId) {
      throw new Error('Page ID is required');
    }

    const response = await this.makeRequest(`/pages/${pageId}`);
    return response;
  }

  async getDatabases() {
    const response = await this.makeRequest('/search', {
      method: 'POST',
      body: JSON.stringify({
        filter: {
          property: 'object',
          value: 'database',
        },
      }),
    });

    return {
      databases: response.results,
      hasMore: response.has_more,
      nextCursor: response.next_cursor,
    };
  }

  async getDatabase(args: z.infer<typeof notionSchema>) {
    const { databaseId } = args;
    
    if (!databaseId) {
      throw new Error('Database ID is required');
    }

    const response = await this.makeRequest(`/databases/${databaseId}`);
    return response;
  }

  async createDatabase(args: {
    parent: { type: string; [key: string]: any };
    title: Array<{ type: string; text: { content: string } }>;
    properties: Record<string, any>;
  }) {
    const { parent, title, properties } = args;

    const response = await this.makeRequest('/databases', {
      method: 'POST',
      body: JSON.stringify({
        parent,
        title,
        properties,
      }),
    });

    return response;
  }

  async search(args: {
    query?: string;
    filter?: {
      property: string;
      value: string;
    };
    sort?: {
      direction: 'ascending' | 'descending';
      timestamp: 'created_time' | 'last_edited_time';
    };
    startCursor?: string;
    pageSize?: number;
  }) {
    const { query, filter, sort, startCursor, pageSize = 50 } = args;

    const body: any = {
      page_size: pageSize,
    };

    if (query) body.query = query;
    if (filter) body.filter = filter;
    if (sort) body.sort = sort;
    if (startCursor) body.start_cursor = startCursor;

    const response = await this.makeRequest('/search', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return {
      results: response.results,
      hasMore: response.has_more,
      nextCursor: response.next_cursor,
    };
  }

  async getBlocks(args: z.infer<typeof notionSchema> & {
    startCursor?: string;
    pageSize?: number;
  }) {
    const { pageId, startCursor, pageSize = 50 } = args;
    
    if (!pageId) {
      throw new Error('Page ID is required');
    }

    let url = `/blocks/${pageId}/children?page_size=${pageSize}`;
    if (startCursor) {
      url += `&start_cursor=${startCursor}`;
    }

    const response = await this.makeRequest(url);
    return response;
  }

  async appendBlocks(args: z.infer<typeof notionSchema> & {
    children: any[];
  }) {
    const { pageId, children } = args;
    
    if (!pageId) {
      throw new Error('Page ID is required');
    }

    const response = await this.makeRequest(`/blocks/${pageId}/children`, {
      method: 'PATCH',
      body: JSON.stringify({
        children,
      }),
    });

    return response;
  }

  async getUsers() {
    const response = await this.makeRequest('/users');
    return {
      users: response.results,
      hasMore: response.has_more,
      nextCursor: response.next_cursor,
    };
  }

  async getUser(args: { userId: string }) {
    const { userId } = args;
    const response = await this.makeRequest(`/users/${userId}`);
    return response;
  }
}
