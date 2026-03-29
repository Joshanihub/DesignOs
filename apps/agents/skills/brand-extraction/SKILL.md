---
name: brand-extraction
trigger_patterns: ['brand', 'colors', 'palette', 'logo', 'identity']
output_format: analysis
requires_tools: ['image_generate']
---

## Purpose
Extract and analyze brand identity elements including color palettes, typography, and visual patterns for DesignOS theme integration.

## Brand Elements Analysis
- **Color Palette**: Primary, secondary, accent colors
- **Typography**: Font families, hierarchy, styles
- **Logo Analysis**: Shape, style, adaptability
- **Visual Patterns**: Consistent design elements
- **Brand Personality**: Tone, values, positioning

## DesignOS Brand Integration
- Convert brand colors to dark theme compatible
- Integrate gold accents appropriately
- Maintain brand recognition in dark context
- Ensure accessibility compliance
- Create responsive brand variations

## Extraction Process
- [ ] Identify primary brand colors
- [ ] Analyze typography usage
- [ ] Extract logo characteristics
- [ ] Document visual patterns
- [ ] Create brand guidelines
- [ ] Generate DesignOS variations

## Implementation
See extract.ts for brand analysis and extraction.
Use image processing and pattern recognition.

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
  brand_kit?: {
    primary_colors: string[];
    secondary_colors: string[];
    accent_colors: string[];
    typography: {
      primary: string;
      secondary: string;
      hierarchy: string[];
    };
    logo_variants: string[];
    designos_theme_colors: string[];
    brand_guidelines: string;
  };
}
```
