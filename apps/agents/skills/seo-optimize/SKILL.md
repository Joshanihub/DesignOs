---
name: seo-optimize
trigger_patterns: ['SEO', 'meta', 'search engine', 'ranking', 'optimize']
output_format: html
requires_tools: ['web_search']
---

## Purpose
Optimize websites for search engines with proper meta tags, structured data, and SEO best practices while maintaining DesignOS dark theme.

## SEO Optimization Areas
- **Meta Tags**: Title, description, keywords, Open Graph
- **Structured Data**: Schema.org markup for rich snippets
- **Technical SEO**: Sitemaps, robots.txt, canonical URLs
- **Content SEO**: Keyword optimization, heading structure
- **Performance SEO**: Core Web Vitals, page speed

## DesignOS SEO Standards
- SEO-friendly dark theme implementation
- Accessible navigation for crawlers
- Optimized images with alt text
- Mobile-first responsive design
- Fast loading with gold accent optimization

## SEO Checklist
- [ ] Unique title tags (50-60 chars)
- [ ] Meta descriptions (150-160 chars)
- [ ] H1-H6 heading hierarchy
- [ ] Image alt attributes
- [ ] Internal linking structure
- [ ] Schema.org markup
- [ ] Open Graph tags
- [ ] Twitter Card tags
- [ ] XML sitemap
- [ ] Robots.txt

## Implementation
See optimize.ts for SEO optimization.
Apply modern SEO best practices.

## Output Format
```typescript
{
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
  seo_improvements?: {
    meta_tags_added: string[];
    structured_data_added: string[];
    technical_seo_fixes: string[];
    content_optimizations: string[];
    performance_improvements: string[];
  };
}
```
