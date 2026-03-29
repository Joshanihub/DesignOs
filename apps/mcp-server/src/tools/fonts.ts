import axios from 'axios';
import { z } from 'zod';

const BrowseFontsSchema = z.object({
  category: z.enum(['serif', 'sans-serif', 'display', 'handwriting', 'monospace']).optional(),
  search: z.string().optional(),
  limit: z.number().min(1).max(100).optional(),
  sort: z.enum(['popularity', 'alpha', 'style', 'trending']).optional(),
  subsets: z.array(z.string()).optional(),
  variable: z.boolean().optional(),
});

const SuggestFontPairingsSchema = z.object({
  designId: z.string(),
  style: z.enum(['modern', 'classic', 'playful', 'elegant', 'minimal']).optional(),
  context: z.enum(['web', 'mobile', 'print']).optional(),
  language: z.string().optional(),
});

const GetFontDetailsSchema = z.object({
  fontFamily: z.string(),
  includeVariants: z.boolean().optional(),
  includeSubsets: z.boolean().optional(),
  includeFiles: z.boolean().optional(),
});

const GetVariableFontsSchema = z.object({
  category: z.enum(['serif', 'sans-serif', 'display', 'handwriting', 'monospace']).optional(),
  axes: z.array(z.string()).optional(),
  limit: z.number().min(1).max(50).optional(),
});

const GenerateFontCSSSchema = z.object({
  fonts: z.array(z.object({
    family: z.string(),
    variants: z.array(z.string()).optional(),
    subsets: z.array(z.string()).optional(),
    display: z.enum(['auto', 'block', 'swap', 'fallback', 'optional']).optional(),
  })),
  format: z.enum(['import', 'link', 'variables']).optional(),
  includeCSS: z.boolean().optional(),
});

const PreviewFontSchema = z.object({
  fontFamily: z.string(),
  text: z.string().optional(),
  size: z.number().optional(),
  weight: z.number().optional(),
  style: z.enum(['normal', 'italic']).optional(),
});

export class FontsAPI {
  private googleFontsApiKey: string;
  private baseUrl = 'https://www.googleapis.com/webfonts/v1';
  private cache = new Map<string, any>();
  private cacheExpiry = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.googleFontsApiKey = process.env.GOOGLE_FONTS_API_KEY || '';
  }

  async browse(args: unknown) {
    const { 
      category, 
      search, 
      limit = 20,
      sort = 'popularity',
      subsets,
      variable = false
    } = BrowseFontsSchema.parse(args);

    try {
      // Check cache first
      const cacheKey = `browse:${category}:${search}:${limit}:${sort}:${subsets?.join(',')}:${variable}`;
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      // Fetch fonts from Google Fonts API
      const fonts = await this.fetchGoogleFonts(category, search, limit, sort, subsets, variable);
      
      // Add font pairings and metadata
      const enrichedFonts = await this.enrichFontData(fonts);

      const result = {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              category,
              search,
              limit,
              sort,
              subsets,
              variable,
              total: enrichedFonts.length,
              fonts: enrichedFonts,
            }, null, 2),
          },
        ],
      };

      // Cache the result
      this.setCache(cacheKey, result);
      return result;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        
        if (status === 403) {
          throw new Error('Invalid Google Fonts API key. Please check your API key and try again.');
        } else if (status === 429) {
          throw new Error('API rate limit exceeded. Please try again later.');
        } else {
          throw new Error(`Google Fonts API error (${status}): ${message}`);
        }
      }
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during font browsing',
            }, null, 2),
          },
        ],
      };
    }
  }

  async suggestPairings(args: unknown) {
    const { 
      designId, 
      style = 'modern',
      context = 'web',
      language = 'en'
    } = SuggestFontPairingsSchema.parse(args);

    try {
      // Load design to analyze typography needs
      const designData = await this.loadDesign(designId);
      const typographyAnalysis = this.analyzeTypography(designData);

      // Generate font pairings based on style and analysis
      const pairings = await this.generateFontPairings(style, typographyAnalysis, context, language);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              designId,
              style,
              context,
              language,
              analysis: typographyAnalysis,
              pairings,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during font pairing suggestion',
            }, null, 2),
          },
        ],
      };
    }
  }

  async getFontDetails(args: unknown) {
    const {
      fontFamily,
      includeVariants = true,
      includeSubsets = true,
      includeFiles = true
    } = GetFontDetailsSchema.parse(args);

    try {
      // Check cache first
      const cacheKey = `details:${fontFamily}:${includeVariants}:${includeSubsets}:${includeFiles}`;
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      const font = await this.fetchFontDetails(fontFamily);
      
      const result = {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              fontFamily,
              font: {
                family: font.family,
                category: font.category,
                variants: includeVariants ? font.variants : undefined,
                subsets: includeSubsets ? font.subsets : undefined,
                files: includeFiles ? font.files : undefined,
                version: font.version,
                lastModified: font.lastModified,
                variable: this.checkVariableFont(font),
                popularity: this.getPopularityScore(font),
                metadata: this.getFontMetadata(font),
              },
            }, null, 2),
          },
        ],
      };

      this.setCache(cacheKey, result);
      return result;
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during font details retrieval',
            }, null, 2),
          },
        ],
      };
    }
  }

  async getVariableFonts(args: unknown) {
    const {
      category,
      axes = ['wght'],
      limit = 20
    } = GetVariableFontsSchema.parse(args);

    try {
      // Check cache first
      const cacheKey = `variable:${category}:${axes.join(',')}:${limit}`;
      const cached = this.getFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      const allFonts = await this.fetchGoogleFonts(category, undefined, 100, 'popularity', undefined, true);
      const variableFonts = allFonts.filter(font => 
        this.checkVariableFont(font) && 
        this.hasVariableAxes(font, axes)
      ).slice(0, limit);

      const enrichedFonts = await this.enrichVariableFontData(variableFonts, axes);

      const result = {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              category,
              axes,
              total: enrichedFonts.length,
              fonts: enrichedFonts,
            }, null, 2),
          },
        ],
      };

      this.setCache(cacheKey, result);
      return result;
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during variable font retrieval',
            }, null, 2),
          },
        ],
      };
    }
  }

  async generateFontCSS(args: unknown) {
    const {
      fonts,
      format = 'import',
      includeCSS = true
    } = GenerateFontCSSSchema.parse(args);

    try {
      const css = this.generateOptimizedFontCSS(fonts, format, includeCSS);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              format,
              includeCSS,
              css,
              googleFontsLink: this.generateGoogleFontsLink(fonts),
              fontFace: this.generateFontFace(fonts),
              variables: this.generateCSSVariables(fonts),
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during CSS generation',
            }, null, 2),
          },
        ],
      };
    }
  }

  async previewFont(args: unknown) {
    const {
      fontFamily,
      text = 'The quick brown fox jumps over the lazy dog',
      size = 24,
      weight = 400,
      style = 'normal'
    } = PreviewFontSchema.parse(args);

    try {
      const preview = this.generateFontPreview(fontFamily, text, size, weight, style);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              fontFamily,
              text,
              size,
              weight,
              style,
              preview,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during font preview generation',
            }, null, 2),
          },
        ],
      };
    }
  }

  // Helper methods
  private suggestPairingForFont(font: any): any {
    const pairings: { [key: string]: string[] } = {
      'Inter': ['Playfair Display', 'Space Mono'],
      'Playfair Display': ['Inter', 'Space Mono'],
      'Space Mono': ['Inter', 'Playfair Display'],
      'Roboto': ['Roboto Slab', 'Lato'],
      'Open Sans': ['Lato', 'Roboto Slab'],
      'Lato': ['Playfair Display', 'Roboto'],
      'Montserrat': ['Roboto Slab', 'Open Sans'],
      'Roboto Slab': ['Open Sans', 'Roboto'],
      'Raleway': ['Roboto', 'Lato'],
      'Poppins': ['Roboto Slab', 'Inter'],
    };

    return {
      heading: pairings[font.family]?.[0] || 'Playfair Display',
      body: pairings[font.family]?.[1] || 'Inter',
      mono: 'Space Mono',
    };
  }

  private generatePreviewUrl(font: any): string {
    const family = encodeURIComponent(font.family);
    const text = 'The quick brown fox jumps over the lazy dog';
    return `https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`;
  }

  private getUsageRecommendations(font: any): any {
    const recommendations = {
      'sans-serif': {
        heading: false,
        body: true,
        paragraph: true,
        UI: true,
      },
      'serif': {
        heading: true,
        body: true,
        paragraph: true,
        UI: false,
      },
      'display': {
        heading: true,
        body: false,
        paragraph: false,
        UI: false,
      },
      'monospace': {
        heading: false,
        body: false,
        paragraph: false,
        UI: true,
      },
      'handwriting': {
        heading: false,
        body: false,
        paragraph: false,
        UI: false,
      },
    };

    return recommendations[font.category as keyof typeof recommendations] || {
      heading: false,
      body: true,
      paragraph: true,
      UI: false,
    };
  }

  private checkVariableFont(font: any): boolean {
    // Check if font has variable font variants
    return font.variants.some((variant: string) => 
      variant.includes('wght') || 
      variant.includes('wdth') || 
      variant.includes('slnt') ||
      variant.includes('opsz')
    );
  }

  private getPopularityScore(font: any): number {
    // Simulate popularity score (in real implementation, this would come from analytics)
    const popularFonts = [
      'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 
      'Poppins', 'Roboto Slab', 'Playfair Display', 'Raleway'
    ];

    if (popularFonts.includes(font.family)) {
      return 85 + Math.random() * 15; // 85-100
    }
    return 50 + Math.random() * 35; // 50-85
  }

  // Cache management methods
  private getFromCache(key: string): any {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }
    return null;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  private async fetchGoogleFonts(category?: string, search?: string, limit: number = 20, sort: string = 'popularity', subsets?: string[], variable: boolean = false): Promise<any[]> {
    try {
      const params: any = {
        key: this.googleFontsApiKey,
        sort,
      };

      if (category) {
        params.category = category;
      }

      if (search) {
        params.search = search;
      }

      if (subsets && subsets.length > 0) {
        params.subset = subsets.join(',');
      }

      const response = await axios.get(`${this.baseUrl}/webfonts`, { params });
      let fonts = response.data.items || [];

      // Filter for variable fonts if requested
      if (variable) {
        fonts = fonts.filter((font: any) => this.checkVariableFont(font));
      }

      return fonts.slice(0, limit).map((font: any) => ({
        family: font.family,
        category: font.category,
        variants: font.variants,
        subsets: font.subsets,
        version: font.version,
        lastModified: font.lastModified,
        files: font.files,
      }));
    } catch (error) {
      console.warn('Failed to fetch Google Fonts:', error);
      // Return fallback fonts
      return this.getFallbackFonts(category, limit, variable);
    }
  }

  private async fetchFontDetails(fontFamily: string): Promise<any> {
    try {
      const response = await axios.get(`${this.baseUrl}/webfonts`, {
        params: {
          key: this.googleFontsApiKey,
          family: fontFamily,
        },
      });

      const fonts = response.data.items || [];
      const font = fonts.find((f: any) => f.family === fontFamily);
      
      if (!font) {
        throw new Error(`Font family "${fontFamily}" not found`);
      }

      return {
        family: font.family,
        category: font.category,
        variants: font.variants,
        subsets: font.subsets,
        version: font.version,
        lastModified: font.lastModified,
        files: font.files,
      };
    } catch (error) {
      console.warn('Failed to fetch font details:', error);
      // Return fallback font
      const fallback = this.getFallbackFonts(undefined, 1, false);
      if (fallback.length > 0) {
        return fallback[0];
      }
      throw new Error(`Font family "${fontFamily}" not found`);
    }
  }

  private getFallbackFonts(category?: string, limit: number = 20, variable: boolean = false): any[] {
    const fallbackFonts = [
      {
        family: 'Inter',
        category: 'sans-serif',
        variants: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
        subsets: ['latin'],
        version: 'v12',
        lastModified: '2022-01-01',
        files: {
          regular: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff2',
        },
      },
      {
        family: 'Playfair Display',
        category: 'serif',
        variants: ['regular', '500', '600', '700', '800', '900'],
        subsets: ['latin'],
        version: 'v30',
        lastModified: '2022-01-01',
        files: {
          regular: 'https://fonts.gstatic.com/s/playfairdisplay/v30/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWMI.woff2',
        },
      },
      {
        family: 'Space Mono',
        category: 'monospace',
        variants: ['regular', 'italic', '700', '700italic'],
        subsets: ['latin'],
        version: 'v13',
        lastModified: '2022-01-01',
        files: {
          regular: 'https://fonts.gstatic.com/s/spacemono/v13/i7dPIFZifjKcF5UAWdDRYEF8RQ.woff2',
        },
      },
    ];

    let filtered = fallbackFonts;
    if (category && category !== 'all') {
      filtered = fallbackFonts.filter(font => font.category === category);
    }

    if (variable) {
      filtered = filtered.filter(font => this.checkVariableFont(font));
    }

    return filtered.slice(0, limit);
  }

  private async enrichFontData(fonts: any[]): Promise<any[]> {
    return fonts.map(font => ({
      ...font,
      pairing: this.suggestPairingForFont(font),
      preview: this.generatePreviewUrl(font),
      usage: this.getUsageRecommendations(font),
      variable: this.checkVariableFont(font),
      popularity: this.getPopularityScore(font),
      metadata: this.getFontMetadata(font),
    }));
  }

  private async enrichVariableFontData(fonts: any[], axes: string[]): Promise<any[]> {
    return fonts.map(font => ({
      ...font,
      variableAxes: this.extractVariableAxes(font),
      supportedAxes: this.getSupportedAxes(font, axes),
      cssVariableFormat: this.generateCSSVariableFormat(font),
      recommendedUses: this.getVariableFontUses(font, axes),
    }));
  }

  private extractVariableAxes(font: any): string[] {
    const axes: string[] = [];
    font.variants.forEach((variant: string) => {
      if (variant.includes('wght')) axes.push('wght');
      if (variant.includes('wdth')) axes.push('wdth');
      if (variant.includes('slnt')) axes.push('slnt');
      if (variant.includes('opsz')) axes.push('opsz');
      if (variant.includes('GRAD')) axes.push('GRAD');
      if (variant.includes('XTRA')) axes.push('XTRA');
      if (variant.includes('YOPQ')) axes.push('YOPQ');
    });
    return [...new Set(axes)];
  }

  private hasVariableAxes(font: any, requiredAxes: string[]): boolean {
    const availableAxes = this.extractVariableAxes(font);
    return requiredAxes.every(axis => availableAxes.includes(axis));
  }

  private getSupportedAxes(font: any, requestedAxes: string[]): string[] {
    const availableAxes = this.extractVariableAxes(font);
    return requestedAxes.filter(axis => availableAxes.includes(axis));
  }

  private generateCSSVariableFormat(font: any): string {
    const axes = this.extractVariableAxes(font);
    if (axes.length === 0) return '';
    
    const family = font.family.replace(/\s+/g, '+');
    const axisSettings = axes.map(axis => {
      switch (axis) {
        case 'wght': return '100..900';
        case 'wdth': return '75..125';
        case 'slnt': return '-10..0';
        case 'opsz': return '6..72';
        default: return '1';
      }
    }).join(',');
    
    return `@supports (font-variation-settings: normal) { font-family: '${font.family}'; font-style: normal; font-weight: 100 900; src: url('https://fonts.gstatic.com/s/${family.toLowerCase()}/v${font.version.replace('v', '')}/${family}-variable.woff2') format('woff2-variations'), url('https://fonts.gstatic.com/s/${family.toLowerCase()}/v${font.version.replace('v', '')}/${family}-variable.woff2') format('woff2-variations'); }`;
  }

  private getVariableFontUses(font: any, axes: string[]): string[] {
    const uses: string[] = [];
    
    if (axes.includes('wght')) {
      uses.push('Dynamic text sizing', 'Interactive typography', 'Responsive headlines');
    }
    
    if (axes.includes('wdth')) {
      uses.push('Adaptive layouts', 'Text compression/expansion', 'Dynamic spacing');
    }
    
    if (axes.includes('slnt')) {
      uses.push('Expressive typography', 'Dynamic italics', 'Interactive effects');
    }
    
    if (axes.includes('opsz')) {
      uses.push('Optical sizing', 'Print optimization', 'Size-specific rendering');
    }
    
    return uses;
  }

  private getFontMetadata(font: any): any {
    return {
      designer: 'Google Fonts',
      license: 'Open Font License',
      classification: font.category,
      characterCount: this.estimateCharacterCount(font),
      languages: this.getSupportedLanguages(font),
      bestFor: this.getBestUseCases(font),
      similarFonts: this.getSimilarFonts(font),
    };
  }

  private estimateCharacterCount(font: any): number {
    // Estimate based on subsets
    const subsetCounts: Record<string, number> = {
      'latin': 26,
      'latin-ext': 100,
      'cyrillic': 66,
      'cyrillic-ext': 100,
      'greek': 24,
      'greek-ext': 100,
      'vietnamese': 100,
      'arabic': 100,
      'bengali': 100,
      'devanagari': 100,
      'gujarati': 100,
      'gurmukhi': 100,
      'kannada': 100,
      'khmer': 100,
      'korean': 100,
      'malayalam': 100,
      'myanmar': 100,
      'oriya': 100,
      'sinhala': 100,
      'tamil': 100,
      'telugu': 100,
      'thai': 100,
      'tibetan': 100,
      'chinese-hongkong': 100,
      'chinese-simplified': 100,
      'chinese-traditional': 100,
      'japanese': 100,
    };

    return font.subsets.reduce((total: number, subset: string) => {
      return total + (subsetCounts[subset] || 0);
    }, 0);
  }

  private getSupportedLanguages(font: any): string[] {
    const languageMap: Record<string, string[]> = {
      'latin': ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese'],
      'latin-ext': ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Dutch', 'Polish', 'Romanian', 'Czech'],
      'cyrillic': ['Russian', 'Bulgarian', 'Serbian'],
      'cyrillic-ext': ['Russian', 'Bulgarian', 'Serbian', 'Ukrainian'],
      'greek': ['Greek'],
      'greek-ext': ['Greek'],
      'vietnamese': ['Vietnamese'],
      'arabic': ['Arabic'],
      'devanagari': ['Hindi', 'Marathi', 'Nepali'],
      'bengali': ['Bengali'],
      'tamil': ['Tamil'],
      'telugu': ['Telugu'],
      'chinese-simplified': ['Chinese (Simplified)'],
      'chinese-traditional': ['Chinese (Traditional)'],
      'japanese': ['Japanese'],
      'korean': ['Korean'],
    };

    const languages: string[] = [];
    font.subsets.forEach((subset: string) => {
      if (languageMap[subset]) {
        languages.push(...languageMap[subset]);
      }
    });

    return [...new Set(languages)];
  }

  private getBestUseCases(font: any): string[] {
    const useCases: Record<string, string[]> = {
      'sans-serif': ['Body text', 'UI design', 'Headings', 'Navigation'],
      'serif': ['Headings', 'Body text', 'Print', 'Editorial'],
      'display': ['Headings', 'Logos', 'Posters', 'Branding'],
      'monospace': ['Code', 'Data', 'Technical content'],
      'handwriting': ['Creative projects', 'Personal branding', 'Invitations'],
    };

    return useCases[font.category] || ['General use'];
  }

  private getSimilarFonts(font: any): string[] {
    const similarityMap: Record<string, string[]> = {
      'Inter': ['Roboto', 'Open Sans', 'Lato', 'Helvetica Neue'],
      'Roboto': ['Inter', 'Open Sans', 'Lato', 'Noto Sans'],
      'Open Sans': ['Inter', 'Roboto', 'Lato', 'Noto Sans'],
      'Playfair Display': ['Lora', 'Merriweather', 'Crimson Text', 'Libre Baskerville'],
      'Montserrat': ['Poppins', 'Raleway', 'Nunito', 'Oswald'],
      'Space Mono': ['Fira Code', 'JetBrains Mono', 'Source Code Pro', 'IBM Plex Mono'],
    };

    return similarityMap[font.family] || [];
  }

  private async loadDesign(designId: string): Promise<any> {
    // In a real implementation, this would load from database
    return {
      id: designId,
      html: `
        <div class="design">
          <h1>Amazing Design</h1>
          <p>This is a paragraph of text.</p>
          <code>code snippet</code>
        </div>
      `,
      css: `
        h1 { font-size: 2rem; }
        p { font-size: 1rem; }
        code { font-family: monospace; }
      `,
      metadata: {
        title: 'Sample Design',
        style: 'modern',
        framework: 'html',
      },
    };
  }

  private analyzeTypography(design: any): any {
    // Analyze the design to understand typography needs
    const html = design.html;
    const css = design.css;

    const analysis = {
      hasHeadings: /<h[1-6]/i.test(html),
      hasParagraphs: /<p>/i.test(html),
      hasCode: /<code>/i.test(html),
      currentFonts: this.extractCurrentFonts(css),
      textDensity: this.calculateTextDensity(html),
      complexity: this.assessComplexity(html, css),
    };

    return analysis;
  }

  private extractCurrentFonts(css: string): any {
    const fontRegex = /font-family:\s*['"]([^'"]+)['"]/gi;
    const matches = css.match(fontRegex) || [];
    
    return matches.map(match => {
      const font = match.match(/['"]([^'"]+)['"]/);
      return font ? font[1] : null;
    }).filter(Boolean);
  }

  private calculateTextDensity(html: string): string {
    const textContent = html.replace(/<[^>]*>/g, '').trim();
    const textLength = textContent.length;
    
    if (textLength < 100) return 'low';
    if (textLength < 500) return 'medium';
    return 'high';
  }

  private assessComplexity(html: string, css: string): string {
    const elementCount = (html.match(/<\w+/g) || []).length;
    const cssRules = (css.match(/\{[^}]*\}/g) || []).length;
    
    if (elementCount < 10 && cssRules < 5) return 'simple';
    if (elementCount < 20 && cssRules < 15) return 'moderate';
    return 'complex';
  }

  private async generateFontPairings(style: string, analysis: any, context: string = 'web', language: string = 'en'): Promise<any[]> {
    const stylePairings = {
      modern: [
        {
          name: 'Clean & Professional',
          heading: 'Inter',
          body: 'Inter',
          mono: 'Space Mono',
          description: 'Clean, modern sans-serif perfect for tech and business',
        },
        {
          name: 'Bold & Impactful',
          heading: 'Montserrat',
          body: 'Open Sans',
          mono: 'Space Mono',
          description: 'Strong geometric shapes with excellent readability',
        },
      ],
      classic: [
        {
          name: 'Timeless Elegance',
          heading: 'Playfair Display',
          body: 'Lato',
          mono: 'Space Mono',
          description: 'Classic serif with modern sans-serif body text',
        },
        {
          name: 'Traditional & Readable',
          heading: 'Roboto Slab',
          body: 'Roboto',
          mono: 'Space Mono',
          description: 'Traditional slab serif with clean sans-serif pairing',
        },
      ],
      playful: [
        {
          name: 'Fun & Creative',
          heading: 'Poppins',
          body: 'Open Sans',
          mono: 'Space Mono',
          description: 'Rounded, friendly fonts with creative personality',
        },
        {
          name: 'Whimsical & Bold',
          heading: 'Raleway',
          body: 'Lato',
          mono: 'Space Mono',
          description: 'Elegant display font with approachable body text',
        },
      ],
      elegant: [
        {
          name: 'Sophisticated & Refined',
          heading: 'Playfair Display',
          body: 'Inter',
          mono: 'Space Mono',
          description: 'Elegant serif with clean, modern sans-serif',
        },
        {
          name: 'Luxury & Premium',
          heading: 'Montserrat',
          body: 'Inter',
          mono: 'Space Mono',
          description: 'Premium geometric fonts for high-end designs',
        },
      ],
      minimal: [
        {
          name: 'Ultra Clean',
          heading: 'Inter',
          body: 'Inter',
          mono: 'Space Mono',
          description: 'Minimal, functional typography system',
        },
        {
          name: 'Simple & Direct',
          heading: 'Roboto',
          body: 'Roboto',
          mono: 'Space Mono',
          description: 'Google\'s system fonts for maximum clarity',
        },
      ],
    };

    const basePairings = stylePairings[style as keyof typeof stylePairings] || stylePairings.modern;

    // Add analysis-based recommendations
    return basePairings.map(pairing => ({
      ...pairing,
      recommended: this.isRecommendedForAnalysis(pairing, analysis),
      css: this.generateFontCSSForPairing(pairing),
      googleFontsLink: this.generateGoogleFontsLink([pairing.heading, pairing.body, pairing.mono]),
      context: this.getContextRecommendations(pairing, context),
      language: this.getLanguageRecommendations(pairing, language),
    }));
  }

  private isRecommendedForAnalysis(pairing: any, analysis: any): boolean {
    // Recommend pairings based on design analysis
    if (analysis.hasCode && pairing.mono === 'Space Mono') {
      return true;
    }
    if (analysis.textDensity === 'high' && pairing.body === 'Inter') {
      return true;
    }
    if (analysis.complexity === 'simple' && pairing.heading === 'Playfair Display') {
      return true;
    }
    return false;
  }

  private getContextRecommendations(pairing: any, context: string): string[] {
    const contextMap: Record<string, string[]> = {
      'web': ['Web applications', 'Responsive design', 'Cross-browser compatibility'],
      'mobile': ['Mobile apps', 'Touch interfaces', 'Small screen optimization'],
      'print': ['Print design', 'Typography clarity', 'Paper optimization'],
    };

    return contextMap[context] || ['General use'];
  }

  private getLanguageRecommendations(pairing: any, language: string): string[] {
    const languageMap: Record<string, string[]> = {
      'en': ['English text', 'Latin characters', 'Western typography'],
      'zh': ['Chinese text', 'CJK characters', 'Asian typography'],
      'ja': ['Japanese text', 'Hiragana, Katakana, Kanji', 'Asian typography'],
      'ko': ['Korean text', 'Hangul characters', 'Asian typography'],
      'ar': ['Arabic text', 'Right-to-left', 'Middle Eastern typography'],
    };

    return languageMap[language] || ['Universal text'];
  }

  private generateFontCSSForPairing(pairing: any): string {
    return `
/* Font imports */
@import url('https://fonts.googleapis.com/css2?family=${encodeURIComponent(pairing.heading)}:wght@400;700&family=${encodeURIComponent(pairing.body)}:wght@300;400;600&family=Space+Mono:wght@400;700&display=swap');

/* Font variables */
:root {
  --font-heading: '${pairing.heading}', sans-serif;
  --font-body: '${pairing.body}', sans-serif;
  --font-mono: 'Space Mono', monospace;
}

/* Typography styles */
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
  font-weight: 700;
  line-height: 1.2;
}

p, span, div {
  font-family: var(--font-body);
  font-weight: 400;
  line-height: 1.5;
}

code, pre {
  font-family: var(--font-mono);
  font-weight: 400;
}
    `.trim();
  }

  private generateGoogleFontsLink(fonts: any[]): string {
    const fontParams = fonts.map(font => {
      const family = encodeURIComponent(font.family);
      const variants = font.variants?.join(',') || '400;700';
      const subsets = font.subsets?.join(',') || 'latin';
      const display = font.display || 'swap';
      
      return `${family}:wght@${variants}&subset=${subsets}&display=${display}`;
    }).join('&family=');

    return `https://fonts.googleapis.com/css2?family=${fontParams}`;
  }

  private generateOptimizedFontCSS(fonts: any[], format: string, includeCSS: boolean): string {
    const fontImports = fonts.map(font => {
      const family = encodeURIComponent(font.family);
      const variants = font.variants?.join(',') || '400;700';
      const subsets = font.subsets?.join(',') || 'latin';
      const display = font.display || 'swap';
      
      if (format === 'import') {
        return `@import url('https://fonts.googleapis.com/css2?family=${family}:wght@${variants}&subset=${subsets}&display=${display}');`;
      } else if (format === 'link') {
        return `<link href="https://fonts.googleapis.com/css2?family=${family}:wght@${variants}&subset=${subsets}&display=${display}" rel="stylesheet">`;
      } else if (format === 'variables') {
        return this.generateVariableFontCSS(font);
      }
      
      return '';
    });

    if (!includeCSS) {
      return fontImports.join('\n');
    }

    const cssVariables = this.generateCSSVariables(fonts);
    const typographyCSS = this.generateTypographyCSS(fonts);

    return `
${fontImports}

${cssVariables}

${typographyCSS}
    `.trim();
  }

  private generateVariableFontCSS(font: any): string {
    const family = font.family.replace(/\s+/g, '+');
    const axes = this.extractVariableAxes(font);
    
    if (axes.length === 0) {
      return `/* ${font.family} is not a variable font */`;
    }

    return `
/* Variable Font: ${font.family} */
@supports (font-variation-settings: normal) {
  @font-face {
    font-family: '${font.family}';
    src: url('https://fonts.gstatic.com/s/${family.toLowerCase()}/v${font.version.replace('v', '')}/${family}-variable.woff2') format('woff2-variations');
    font-weight: 100 900;
    font-stretch: 75% 125%;
    font-style: normal;
  }
}

/* Fallback for non-variable font support */
@supports not (font-font-variations: normal) {
  @import url('https://fonts.googleapis.com/css2?family=${family}:wght@100;200;300;400;500;600;700;800;900&display=swap');
}
    `.trim();
  }

  private generateCSSVariables(fonts: any[]): string {
    const variables = fonts.map((font, index) => {
      const varName = `--font-${font.family.toLowerCase().replace(/\s+/g, '-')}`;
      return `${varName}: '${font.family}', ${font.category};`;
    }).join('\n  ');

    return `
:root {
  ${variables}
}
    `.trim();
  }

  private generateTypographyCSS(fonts: any[]): string {
    const css = fonts.map(font => {
      const varName = `--font-${font.family.toLowerCase().replace(/\s+/g, '-')}`;
      return `
/* ${font.family} typography */
.font-${font.family.toLowerCase().replace(/\s+/g, '-')} {
  font-family: var(${varName});
}

.${font.family.toLowerCase().replace(/\s+/g, '-')}-heading {
  font-family: var(${varName});
  font-weight: 700;
  line-height: 1.2;
}

.${font.family.toLowerCase().replace(/\s+/g, '-')}-body {
  font-family: var(${varName});
  font-weight: 400;
  line-height: 1.5;
}
      `.trim();
    }).join('\n\n');

    return css;
  }

  private generateFontFace(fonts: any[]): string {
    return fonts.map(font => {
      const family = font.family;
      const files = font.files || {};
      
      const sources = Object.entries(files).map(([weight, url]) => {
        return `url('${url}') format('${this.getFontFormat(url as string)}') ${weight}`;
      }).join(', ');

      return `
@font-face {
  font-family: '${family}';
  src: ${sources};
  font-display: swap;
}
      `.trim();
    }).join('\n\n');
  }

  private getFontFormat(url: string): string {
    if (url.endsWith('.woff2')) return 'woff2';
    if (url.endsWith('.woff')) return 'woff';
    if (url.endsWith('.ttf')) return 'truetype';
    if (url.endsWith('.otf')) return 'opentype';
    if (url.endsWith('.eot')) return 'embedded-opentype';
    return 'woff2';
  }

  private generateFontPreview(fontFamily: string, text: string, size: number, weight: number, style: string): any {
    const family = encodeURIComponent(fontFamily);
    const previewUrl = `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&display=swap`;
    
    return {
      text,
      size,
      weight,
      style,
      fontFamily,
      cssUrl: previewUrl,
      inlineCSS: `
        font-family: '${fontFamily}', sans-serif;
        font-size: ${size}px;
        font-weight: ${weight};
        font-style: ${style};
        line-height: 1.4;
      `,
      html: `<div style="font-family: '${fontFamily}', sans-serif; font-size: ${size}px; font-weight: ${weight}; font-style: ${style}; line-height: 1.4;">${text}</div>`,
    };
  }
}
