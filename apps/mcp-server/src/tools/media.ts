import axios from 'axios';
import { z } from 'zod';

const FillImagesSchema = z.object({
  designId: z.string(),
  style: z.enum(['dark', 'light', 'minimal', 'editorial', 'vibrant']).optional(),
  source: z.enum(['unsplash', 'pexels', 'auto']).optional(),
  maxImages: z.number().optional(),
  orientation: z.enum(['landscape', 'portrait', 'squarish', 'auto']).optional(),
  category: z.string().optional(),
});

const SearchImagesSchema = z.object({
  query: z.string(),
  source: z.enum(['unsplash', 'pexels', 'all']).optional(),
  perPage: z.number().min(1).max(30).optional(),
  page: z.number().min(1).optional(),
  orientation: z.enum(['landscape', 'portrait', 'squarish']).optional(),
  category: z.string().optional(),
  color: z.string().optional(),
});

const GetCollectionsSchema = z.object({
  source: z.enum(['unsplash', 'pexels', 'all']).optional(),
  perPage: z.number().min(1).max(30).optional(),
  page: z.number().min(1).optional(),
});

const GetCollectionImagesSchema = z.object({
  collectionId: z.string(),
  source: z.enum(['unsplash', 'pexels']).optional(),
  perPage: z.number().min(1).max(30).optional(),
  page: z.number().min(1).optional(),
});

const DownloadImageSchema = z.object({
  imageUrl: z.string().url(),
  source: z.enum(['unsplash', 'pexels']),
  imageId: z.string().optional(),
});

const GetImageInfoSchema = z.object({
  imageId: z.string(),
  source: z.enum(['unsplash', 'pexels']),
});

export class MediaAPI {
  private unsplashAccessKey: string;
  private pexelsApiKey: string;
  private unsplashBaseUrl = 'https://api.unsplash.com';
  private pexelsBaseUrl = 'https://api.pexels.com/v1';
  
  constructor() {
    this.unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY || '';
    this.pexelsApiKey = process.env.PEXELS_API_KEY || '';
  }

  async fillImages(args: unknown) {
    const { 
      designId, 
      style = 'modern', 
      source = 'auto',
      maxImages = 10,
      orientation = 'auto',
      category
    } = FillImagesSchema.parse(args);

    try {
      const designData = await this.loadDesign(designId);
      const imagePlaceholders = this.findImagePlaceholders(designData);
      
      // Limit the number of images to process
      const placeholdersToProcess = imagePlaceholders.slice(0, maxImages);
      const filledImages = await this.fillPlaceholders(placeholdersToProcess, style, source, orientation, category);

      const updatedDesign = await this.updateDesignWithImages(designData, filledImages);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              designId,
              style,
              source,
              orientation,
              category,
              placeholdersFound: imagePlaceholders.length,
              placeholdersProcessed: placeholdersToProcess.length,
              imagesFilled: filledImages.length,
              updatedDesign: {
                id: updatedDesign.id,
                modified: true,
                imageCount: filledImages.length,
              },
              images: filledImages.map(img => ({
                id: img.id,
                url: img.url,
                downloadUrl: img.downloadUrl,
                placeholder: img.placeholder,
                source: img.source,
                description: img.description,
                photographer: img.photographer,
                photographerUrl: img.photographerUrl,
                dimensions: img.dimensions,
                keywords: img.keywords,
              })),
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        
        if (status === 401) {
          throw new Error('Invalid API credentials. Please check your Unsplash/Pexels API keys.');
        } else if (status === 429) {
          throw new Error('API rate limit exceeded. Please try again later.');
        } else if (status === 403) {
          throw new Error('Access denied. Please check your API permissions.');
        } else {
          throw new Error(`Media API error (${status}): ${message}`);
        }
      }
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during image filling',
            }, null, 2),
          },
        ],
      };
    }
  }

  async searchImages(args: unknown) {
    const {
      query,
      source = 'all',
      perPage = 20,
      page = 1,
      orientation,
      category,
      color
    } = SearchImagesSchema.parse(args);

    try {
      const results = [];

      if (source === 'unsplash' || source === 'all') {
        if (!this.unsplashAccessKey) {
          throw new Error('Unsplash access key is required');
        }
        const unsplashResults = await this.searchUnsplashImages(query, perPage, page, orientation, category, color);
        results.push(...unsplashResults);
      }

      if (source === 'pexels' || source === 'all') {
        if (!this.pexelsApiKey) {
          throw new Error('Pexels API key is required');
        }
        const pexelsResults = await this.searchPexelsImages(query, perPage, page, orientation, category);
        results.push(...pexelsResults);
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              query,
              source,
              page,
              perPage,
              orientation,
              category,
              color,
              results: results.map(img => ({
                id: img.id,
                url: img.url,
                downloadUrl: img.downloadUrl,
                source: img.source,
                description: img.description,
                photographer: img.photographer,
                photographerUrl: img.photographerUrl,
                dimensions: img.dimensions,
                keywords: img.keywords,
                likes: img.likes,
                views: img.views,
              })),
              total: results.length,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to search images: ${message}`);
      }
      throw new Error('Failed to search images');
    }
  }

  async getCollections(args: unknown) {
    const {
      source = 'all',
      perPage = 20,
      page = 1
    } = GetCollectionsSchema.parse(args);

    try {
      const collections = [];

      if (source === 'unsplash' || source === 'all') {
        if (!this.unsplashAccessKey) {
          throw new Error('Unsplash access key is required');
        }
        const unsplashCollections = await this.getUnsplashCollections(perPage, page);
        collections.push(...unsplashCollections);
      }

      if (source === 'pexels' || source === 'all') {
        if (!this.pexelsApiKey) {
          throw new Error('Pexels API key is required');
        }
        const pexelsCollections = await this.getPexelsCollections(perPage, page);
        collections.push(...pexelsCollections);
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              source,
              page,
              perPage,
              collections: collections.map(collection => ({
                id: collection.id,
                title: collection.title,
                description: collection.description,
                source: collection.source,
                photoCount: collection.photoCount,
                coverPhoto: collection.coverPhoto,
                user: collection.user,
              })),
              total: collections.length,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to get collections: ${message}`);
      }
      throw new Error('Failed to get collections');
    }
  }

  async getCollectionImages(args: unknown) {
    const {
      collectionId,
      source = 'unsplash',
      perPage = 20,
      page = 1
    } = GetCollectionImagesSchema.parse(args);

    try {
      let images = [];

      if (source === 'unsplash') {
        if (!this.unsplashAccessKey) {
          throw new Error('Unsplash access key is required');
        }
        images = await this.getUnsplashCollectionImages(collectionId, perPage, page);
      } else if (source === 'pexels') {
        if (!this.pexelsApiKey) {
          throw new Error('Pexels API key is required');
        }
        images = await this.getPexelsCollectionImages(collectionId, perPage, page);
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              collectionId,
              source,
              page,
              perPage,
              images: images.map(img => ({
                id: img.id,
                url: img.url,
                downloadUrl: img.downloadUrl,
                source: img.source,
                description: img.description,
                photographer: img.photographer,
                photographerUrl: img.photographerUrl,
                dimensions: img.dimensions,
                keywords: img.keywords,
                likes: img.likes,
                views: img.views,
              })),
              total: images.length,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to get collection images: ${message}`);
      }
      throw new Error('Failed to get collection images');
    }
  }

  async downloadImage(args: unknown) {
    const { imageUrl, source, imageId } = DownloadImageSchema.parse(args);

    try {
      let downloadUrl = imageUrl;

      if (source === 'unsplash' && imageId) {
        if (!this.unsplashAccessKey) {
          throw new Error('Unsplash access key is required');
        }
        const triggerDownload = await this.triggerUnsplashDownload(imageId);
        downloadUrl = triggerDownload.url;
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              source,
              imageUrl,
              downloadUrl,
              imageId,
              message: 'Image download URL generated successfully',
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to generate download URL: ${message}`);
      }
      throw new Error('Failed to generate download URL');
    }
  }

  async getImageInfo(args: unknown) {
    const { imageId, source } = GetImageInfoSchema.parse(args);

    try {
      let imageInfo;

      if (source === 'unsplash') {
        if (!this.unsplashAccessKey) {
          throw new Error('Unsplash access key is required');
        }
        imageInfo = await this.getUnsplashImageInfo(imageId);
      } else if (source === 'pexels') {
        if (!this.pexelsApiKey) {
          throw new Error('Pexels API key is required');
        }
        imageInfo = await this.getPexelsImageInfo(imageId);
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              image: imageInfo,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to get image info: ${message}`);
      }
      throw new Error('Failed to get image info');
    }
  }

  private async loadDesign(designId: string): Promise<any> {
    // In a real implementation, this would load from database
    return {
      id: designId,
      html: `
        <div class="hero-section">
          <img src="placeholder-hero.jpg" alt="Hero placeholder" class="hero-image">
          <h1>Amazing Design</h1>
        </div>
        <div class="features">
          <div class="feature">
            <img src="placeholder-feature1.jpg" alt="Feature 1" class="feature-image">
            <h3>Feature One</h3>
          </div>
          <div class="feature">
            <img src="placeholder-feature2.jpg" alt="Feature 2" class="feature-image">
            <h3>Feature Two</h3>
          </div>
        </div>
      `,
      css: `
        .hero-image { width: 100%; height: 400px; object-fit: cover; }
        .feature-image { width: 200px; height: 150px; border-radius: 8px; }
      `,
      metadata: {
        title: 'Sample Design',
        description: 'A sample design with image placeholders',
      },
    };
  }

  private findImagePlaceholders(design: any): any[] {
    const placeholders: any[] = [];
    const html = design.html;

    // Find all img tags with placeholder sources
    const imgRegex = /<img[^>]+src="([^"]*placeholder[^"]*)"[^>]*alt="([^"]*)"[^>]*>/gi;
    let match;

    while ((match = imgRegex.exec(html)) !== null) {
      placeholders.push({
        src: match[1],
        alt: match[2],
        context: this.extractContext(match[0], html),
        position: match.index,
      } as any);
    }

    return placeholders;
  }

  private extractContext(imgTag: string, html: string): any {
    // Extract surrounding text and class names for context
    const beforeMatch = html.substring(0, html.indexOf(imgTag));
    const afterMatch = html.substring(html.indexOf(imgTag) + imgTag.length);

    const classMatch = imgTag.match(/class="([^"]+)"/);
    const className = classMatch ? classMatch[1] : '';

    // Get nearby text for context
    const beforeText = beforeMatch.substring(Math.max(0, beforeMatch.length - 100));
    const afterText = afterMatch.substring(0, 100);

    return {
      className,
      beforeText,
      afterText,
      keywords: this.extractKeywords(beforeText + ' ' + afterText + ' ' + className),
    };
  }

  private extractKeywords(text: string): string[] {
    // Extract meaningful keywords from context
    const keywords = text
      .toLowerCase()
      .replace(/[^a-z\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3)
      .filter(word => !['div', 'class', 'section', 'container', 'wrapper'].includes(word));

    // Remove duplicates and limit to top 5
    return [...new Set(keywords)].slice(0, 5);
  }

  private selectBestSource(style: string): string {
    const styleMapping = {
      dark: 'unsplash',
      light: 'unsplash',
      minimal: 'unsplash',
      editorial: 'pexels',
      vibrant: 'unsplash',
    };

    return styleMapping[style as keyof typeof styleMapping] || 'unsplash';
  }

  private async fillPlaceholders(placeholders: any[], style: string, source: string, orientation: string, category?: string): Promise<any[]> {
    const filledImages: any[] = [];

    for (const placeholder of placeholders) {
      try {
        const imageSource = source === 'auto' ? this.selectBestSource(style) : source;
        const image = await this.searchImage(placeholder.context, style, imageSource, orientation, category);
        
        if (image) {
          filledImages.push({
            id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            placeholder: placeholder.src,
            url: image.url,
            downloadUrl: image.downloadUrl || image.url,
            source: imageSource,
            description: image.description || placeholder.alt,
            photographer: image.photographer,
            photographerUrl: image.photographerUrl,
            keywords: image.keywords || [],
            dimensions: image.dimensions,
            likes: image.likes,
            views: image.views,
          });
        }
      } catch (error) {
        console.warn(`Failed to fill placeholder ${placeholder.src}:`, error);
      }
    }

    return filledImages;
  }

  private async searchImage(context: any, style: string, source: string, orientation: string, category?: string): Promise<any> {
    const searchQuery = this.buildSearchQuery(context, style, category);

    if (source === 'unsplash' && this.unsplashAccessKey) {
      const photos = await this.searchUnsplashImages(searchQuery, 1, 1, orientation, category);
      return photos[0] || null;
    } else if (source === 'pexels' && this.pexelsApiKey) {
      const photos = await this.searchPexelsImages(searchQuery, 1, 1, orientation, category);
      return photos[0] || null;
    }

    // Fallback to a generic image URL
    return {
      url: `https://picsum.photos/800/600?random=${Date.now()}`,
      description: searchQuery,
      photographer: 'Placeholder',
    };
  }

  private buildSearchQuery(context: any, style: string, category?: string): string {
    const keywords = context.keywords.join(' ');
    const styleModifiers = {
      dark: 'dark moody',
      light: 'bright clean',
      minimal: 'minimalist simple',
      editorial: 'professional business',
      vibrant: 'colorful bright',
    };

    const modifier = styleModifiers[style as keyof typeof styleModifiers] || '';
    const categoryTerm = category ? `${category} ` : '';
    return `${categoryTerm}${keywords} ${modifier}`.trim();
  }

  // Enhanced Unsplash API methods
  private async searchUnsplashImages(query: string, perPage: number, page: number, orientation?: string, category?: string, color?: string): Promise<any[]> {
    try {
      const params: any = {
        query,
        per_page: perPage,
        page,
      };

      if (orientation && orientation !== 'auto') {
        params.orientation = orientation;
      }

      if (color) {
        params.color = color;
      }

      const response = await axios.get(`${this.unsplashBaseUrl}/search/photos`, {
        params,
        headers: {
          Authorization: `Client-ID ${this.unsplashAccessKey}`,
        },
      });

      return response.data.results.map((photo: any) => ({
        id: photo.id,
        url: photo.urls.regular,
        downloadUrl: photo.urls.full,
        source: 'unsplash',
        description: photo.alt_description || photo.description,
        photographer: photo.user.name,
        photographerUrl: photo.user.links.html,
        dimensions: {
          width: photo.width,
          height: photo.height,
        },
        keywords: photo.tags?.map((tag: any) => tag.title) || [],
        likes: photo.likes,
        views: photo.views || 0,
      }));
    } catch (error) {
      console.warn('Unsplash search failed:', error);
      return [];
    }
  }

  private async getUnsplashCollections(perPage: number, page: number): Promise<any[]> {
    try {
      const response = await axios.get(`${this.unsplashBaseUrl}/collections`, {
        params: {
          per_page: perPage,
          page,
        },
        headers: {
          Authorization: `Client-ID ${this.unsplashAccessKey}`,
        },
      });

      return response.data.map((collection: any) => ({
        id: collection.id,
        title: collection.title,
        description: collection.description,
        source: 'unsplash',
        photoCount: collection.total_photos,
        coverPhoto: {
          url: collection.cover_photo?.urls?.regular,
          description: collection.cover_photo?.alt_description,
        },
        user: {
          name: collection.user?.name,
          url: collection.user?.links?.html,
        },
      }));
    } catch (error) {
      console.warn('Failed to get Unsplash collections:', error);
      return [];
    }
  }

  private async getUnsplashCollectionImages(collectionId: string, perPage: number, page: number): Promise<any[]> {
    try {
      const response = await axios.get(`${this.unsplashBaseUrl}/collections/${collectionId}/photos`, {
        params: {
          per_page: perPage,
          page,
        },
        headers: {
          Authorization: `Client-ID ${this.unsplashAccessKey}`,
        },
      });

      return response.data.map((photo: any) => ({
        id: photo.id,
        url: photo.urls.regular,
        downloadUrl: photo.urls.full,
        source: 'unsplash',
        description: photo.alt_description || photo.description,
        photographer: photo.user.name,
        photographerUrl: photo.user.links.html,
        dimensions: {
          width: photo.width,
          height: photo.height,
        },
        keywords: photo.tags?.map((tag: any) => tag.title) || [],
        likes: photo.likes,
        views: photo.views || 0,
      }));
    } catch (error) {
      console.warn('Failed to get Unsplash collection images:', error);
      return [];
    }
  }

  private async triggerUnsplashDownload(imageId: string): Promise<any> {
    try {
      const response = await axios.get(`${this.unsplashBaseUrl}/photos/${imageId}/download`, {
        headers: {
          Authorization: `Client-ID ${this.unsplashAccessKey}`,
        },
      });

      return {
        url: response.data.url,
      };
    } catch (error) {
      console.warn('Failed to trigger Unsplash download:', error);
      throw new Error('Failed to trigger download');
    }
  }

  private async getUnsplashImageInfo(imageId: string): Promise<any> {
    try {
      const response = await axios.get(`${this.unsplashBaseUrl}/photos/${imageId}`, {
        headers: {
          Authorization: `Client-ID ${this.unsplashAccessKey}`,
        },
      });

      const photo = response.data;
      return {
        id: photo.id,
        url: photo.urls.regular,
        downloadUrl: photo.urls.full,
        source: 'unsplash',
        description: photo.alt_description || photo.description,
        photographer: photo.user.name,
        photographerUrl: photo.user.links.html,
        dimensions: {
          width: photo.width,
          height: photo.height,
        },
        keywords: photo.tags?.map((tag: any) => tag.title) || [],
        likes: photo.likes,
        views: photo.views || 0,
        downloads: photo.downloads || 0,
        createdat: photo.created_at,
        location: photo.location,
        camera: photo.exif,
      };
    } catch (error) {
      console.warn('Failed to get Unsplash image info:', error);
      throw new Error('Failed to get image info');
    }
  }

  // Enhanced Pexels API methods
  private async searchPexelsImages(query: string, perPage: number, page: number, orientation?: string, category?: string): Promise<any[]> {
    try {
      const params: any = {
        query,
        per_page: perPage,
        page,
      };

      if (orientation && orientation !== 'auto') {
        params.orientation = orientation;
      }

      const response = await axios.get(`${this.pexelsBaseUrl}/search`, {
        params,
        headers: {
          Authorization: this.pexelsApiKey,
        },
      });

      return response.data.photos.map((photo: any) => ({
        id: photo.id,
        url: photo.src.large,
        downloadUrl: photo.src.original,
        source: 'pexels',
        description: photo.alt,
        photographer: photo.photographer,
        photographerUrl: photo.photographer_url,
        dimensions: {
          width: photo.width,
          height: photo.height,
        },
        keywords: [], // Pexels doesn't provide keywords in basic response
        likes: 0, // Pexels doesn't provide likes
        views: 0, // Pexels doesn't provide views
      }));
    } catch (error) {
      console.warn('Pexels search failed:', error);
      return [];
    }
  }

  private async getPexelsCollections(perPage: number, page: number): Promise<any[]> {
    // Pexels doesn't have collections in the same way as Unsplash
    // Return curated collections based on popular categories
    const curatedCollections = [
      {
        id: 'pexels-nature',
        title: 'Nature',
        description: 'Beautiful nature photography',
        source: 'pexels',
        photoCount: 1000,
        coverPhoto: {
          url: 'https://images.pexels.com/photos/957044/nature-forest-trees-fog-957044.jpeg',
          description: 'Nature landscape',
        },
        user: {
          name: 'Pexels',
          url: 'https://www.pexels.com',
        },
      },
      {
        id: 'pexels-technology',
        title: 'Technology',
        description: 'Tech and innovation imagery',
        source: 'pexels',
        photoCount: 800,
        coverPhoto: {
          url: 'https://images.pexels.com/photos/538064/computer-laptop-work-workspace-538064.jpeg',
          description: 'Technology workspace',
        },
        user: {
          name: 'Pexels',
          url: 'https://www.pexels.com',
        },
      },
    ];

    return curatedCollections.slice((page - 1) * perPage, page * perPage);
  }

  private async getPexelsCollectionImages(collectionId: string, perPage: number, page: number): Promise<any[]> {
    // Map collection IDs to search queries
    const collectionQueries: Record<string, string> = {
      'pexels-nature': 'nature landscape',
      'pexels-technology': 'technology computer',
    };

    const query = collectionQueries[collectionId] || 'nature';
    return await this.searchPexelsImages(query, perPage, page);
  }

  private async getPexelsImageInfo(imageId: string): Promise<any> {
    try {
      const response = await axios.get(`${this.pexelsBaseUrl}/photos/${imageId}`, {
        headers: {
          Authorization: this.pexelsApiKey,
        },
      });

      const photo = response.data;
      return {
        id: photo.id,
        url: photo.src.large,
        downloadUrl: photo.src.original,
        source: 'pexels',
        description: photo.alt,
        photographer: photo.photographer,
        photographerUrl: photo.photographer_url,
        dimensions: {
          width: photo.width,
          height: photo.height,
        },
        keywords: [],
        likes: 0,
        views: 0,
        downloads: 0,
        createdat: photo.created_at,
        location: photo.location,
        camera: photo.camera,
      };
    } catch (error) {
      console.warn('Failed to get Pexels image info:', error);
      throw new Error('Failed to get image info');
    }
  }

  private async updateDesignWithImages(design: any, filledImages: any[]): Promise<any> {
    let updatedHtml = design.html;

    // Replace each placeholder with the actual image URL
    for (const image of filledImages) {
      updatedHtml = updatedHtml.replace(
        `src="${image.placeholder}"`,
        `src="${image.url}" alt="${image.description}" loading="lazy"`
      );
    }

    // Add lazy loading CSS if not present
    if (!updatedHtml.includes('loading="lazy"')) {
      design.css += '\nimg { loading: lazy; }';
    }

    return {
      ...design,
      html: updatedHtml,
      metadata: {
        ...design.metadata,
        imagesFilled: filledImages.length,
        lastModified: new Date().toISOString(),
      },
    };
  }
}
