---
name: copy-generation
trigger_patterns: ['copy', 'text', 'headline', 'write', 'content']
output_format: text
requires_tools: ['web_search']
---

## Purpose
Generate compelling marketing copy, headlines, and content that aligns with DesignOS brand voice and dark theme aesthetic.

## Content Types
- **Headlines**: Catchy, benefit-driven titles
- **Body Copy**: Clear, persuasive product descriptions
- **CTA Text**: Action-oriented call-to-action buttons
- **SEO Content**: Optimized meta descriptions and keywords
- **Brand Messaging**: Consistent tone and voice

## DesignOS Brand Voice
- **Sophisticated**: Premium, elegant language
- **Innovative**: Forward-thinking, cutting-edge
- **Accessible**: Clear, inclusive communication
- **Professional**: Industry-leading expertise
- **Dark Theme Aware**: References to elegance, premium feel

## Copy Quality Standards
- [ ] Clear and concise messaging
- [ ] Benefit-focused language
- [ ] SEO-optimized keywords
- [ ] Brand voice consistency
- [ ] Accessibility compliance
- [ ] Cultural sensitivity
- [ ] Action-oriented CTAs

## Implementation
See generate.ts for copy generation.
Use AI to create on-brand content.

## Output Format
```typescript
{
  success: boolean;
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
  generated_content?: {
    headlines: string[];
    body_copy: string[];
    cta_text: string[];
    seo_meta: string[];
    brand_messaging: string[];
  };
}
```
