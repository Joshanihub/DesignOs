export interface UrlAnalysisResult {
  url: string;
  title?: string;
  description?: string;
  technologies: string[];
  performance: {
    loadTime: number;
    totalSize: number;
    requestCount: number;
    lighthouseScore?: number;
  };
  accessibility: {
    score: number;
    issues: string[];
  };
  seo: {
    score: number;
    title: string;
    description: string;
    h1: string;
    metaDescription: string;
  };
  structure: {
    headings: { level: number; text: string; count: number }[];
    images: { alt: string; src: string }[];
    links: { text: string; href: string }[];
    forms: { action: string; method: string; fields: number }[];
  };
}

export class UrlAnalyzerTool {
  async analyzeUrl(url: string): Promise<UrlAnalysisResult> {
    try {
      // Fetch the HTML content
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; DesignOS-Agent/1.0)',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch URL: ${response.status}`);
      }

      const html = await response.text();
      const startTime = Date.now();

      // Parse HTML content
      const analysis = this.parseHtml(html, url);

      // Calculate performance metrics
      analysis.performance = {
        loadTime: Date.now() - startTime,
        totalSize: new Blob([html]).size,
        requestCount: 1, // Simplified - would need more complex analysis
      };

      return analysis;
    } catch (error) {
      console.error('URL analysis failed:', error);
      return {
        url,
        technologies: [],
        performance: { loadTime: 0, totalSize: 0, requestCount: 0 },
        accessibility: { score: 0, issues: [`Analysis failed: ${error}`] },
        seo: { score: 0, title: '', description: '', h1: '', metaDescription: '' },
        structure: { headings: [], images: [], links: [], forms: [] },
      };
    }
  }

  private parseHtml(html: string, url: string): UrlAnalysisResult {
    const result: UrlAnalysisResult = {
      url,
      technologies: [],
      performance: { loadTime: 0, totalSize: 0, requestCount: 0 },
      accessibility: { score: 0, issues: [] },
      seo: { score: 0, title: '', description: '', h1: '', metaDescription: '' },
      structure: { headings: [], images: [], links: [], forms: [] },
    };

    // Extract title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      result.title = titleMatch[1].trim();
      result.seo.title = result.title;
    }

    // Extract meta description
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    if (descMatch) {
      result.description = descMatch[1].trim();
      result.seo.metaDescription = result.description;
    }

    // Extract H1
    const h1Match = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
    if (h1Match) {
      result.seo.h1 = h1Match[1].trim();
    }

    // Extract headings
    const headingRegex = /<h([1-6])[^>]*>([^<]+)<\/h[1-6]>/gi;
    let headingMatch;
    const headingCounts: Record<number, number> = {};
    
    while ((headingMatch = headingRegex.exec(html)) !== null) {
      const level = parseInt(headingMatch[1]);
      const text = headingMatch[2].trim();
      
      headingCounts[level] = (headingCounts[level] || 0) + 1;
      
      result.structure.headings.push({
        level,
        text,
        count: headingCounts[level],
      });
    }

    // Extract images
    const imgRegex = /<img[^>]*src=["']([^"']+)["'][^>]*(?:alt=["']([^"']*)["'])?[^>]*>/gi;
    let imgMatch;
    
    while ((imgMatch = imgRegex.exec(html)) !== null) {
      result.structure.images.push({
        src: imgMatch[1],
        alt: imgMatch[2] || '',
      });
    }

    // Check for alt text issues
    const imagesWithoutAlt = result.structure.images.filter(img => !img.alt);
    if (imagesWithoutAlt.length > 0) {
      result.accessibility.issues.push(`${imagesWithoutAlt.length} images missing alt text`);
    }

    // Extract links
    const linkRegex = /<a[^>]*href=["']([^"']+)["'][^>]*>([^<]*)<\/a>/gi;
    let linkMatch;
    
    while ((linkMatch = linkRegex.exec(html)) !== null) {
      result.structure.links.push({
        href: linkMatch[1],
        text: linkMatch[2].trim(),
      });
    }

    // Extract forms
    const formRegex = /<form[^>]*action=["']([^"']*)["'][^>]*method=["']([^"']*)["'][^>]*>([\s\S]*?)<\/form>/gi;
    let formMatch;
    
    while ((formMatch = formRegex.exec(html)) !== null) {
      const formContent = formMatch[3];
      const fieldCount = (formContent.match(/<input|<select|<textarea/gi) || []).length;
      
      result.structure.forms.push({
        action: formMatch[1],
        method: formMatch[2] || 'get',
        fields: fieldCount,
      });
    }

    // Detect technologies (simplified)
    result.technologies = this.detectTechnologies(html);

    // Calculate SEO score
    result.seo.score = this.calculateSeoScore(result);

    // Calculate accessibility score (simplified)
    result.accessibility.score = Math.max(0, 100 - result.accessibility.issues.length * 10);

    return result;
  }

  private detectTechnologies(html: string): string[] {
    const technologies: string[] = [];
    
    const techPatterns = {
      'react': /react|React/i,
      'vue': /vue|Vue/i,
      'angular': /angular|Angular/i,
      'next.js': /next/i,
      'tailwind': /tailwind/i,
      'bootstrap': /bootstrap/i,
      'jquery': /jquery|\$\(document\)/i,
      'typescript': /typescript/i,
      'wordpress': /wp-content|wp-json/i,
    };

    for (const [tech, pattern] of Object.entries(techPatterns)) {
      if (pattern.test(html)) {
        technologies.push(tech);
      }
    }

    return technologies;
  }

  private calculateSeoScore(analysis: UrlAnalysisResult): number {
    let score = 0;
    
    // Title score (30 points)
    if (analysis.seo.title && analysis.seo.title.length > 0) {
      score += Math.min(30, analysis.seo.title.length >= 30 ? 30 : analysis.seo.title.length);
    }
    
    // Meta description score (30 points)
    if (analysis.seo.metaDescription && analysis.seo.metaDescription.length > 0) {
      score += Math.min(30, analysis.seo.metaDescription.length >= 120 ? 30 : analysis.seo.metaDescription.length / 4);
    }
    
    // H1 score (20 points)
    if (analysis.seo.h1 && analysis.seo.h1.length > 0) {
      score += 20;
    }
    
    // Heading structure score (20 points)
    const hasH1 = analysis.structure.headings.some(h => h.level === 1);
    const hasH2 = analysis.structure.headings.some(h => h.level === 2);
    if (hasH1 && hasH2) {
      score += 20;
    }

    return Math.min(100, score);
  }
}
