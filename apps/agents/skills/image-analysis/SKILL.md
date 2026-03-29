---
name: image-analysis
trigger_patterns: ['analyze image', 'screenshot', 'looks like', 'vision']
output_format: analysis
requires_tools: ['screenshot']
---

## Purpose
Analyze images and screenshots using computer vision to extract design patterns, layout structures, and visual elements for DesignOS recreation.

## Analysis Capabilities
- **Layout Detection**: Identify grid systems, component structure, navigation patterns
- **Color Extraction**: Pull color palettes, identify dark/theme usage
- **Typography Analysis**: Font families, sizes, hierarchy detection
- **Component Recognition**: Buttons, forms, cards, headers, footers
- **Style Classification**: Modern, minimal, bold, elegant aesthetics

## Visual Pattern Recognition
- [ ] Navigation structure and placement
- [ ] Content hierarchy and flow
- [ ] Interactive elements and states
- [ ] Responsive design patterns
- [ ] Animation and transition hints
- [ ] Accessibility features

## DesignOS Compliance Analysis
- [ ] Dark theme suitability assessment
- [ ] Gold accent integration opportunities
- [ ] Component library alignment
- [ ] Responsive breakpoint needs
- [ ] Accessibility enhancement potential

## Implementation
See analyze.ts for the implementation.
Use computer vision APIs and pattern recognition.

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
  analysis?: {
    layout_pattern: string;
    color_palette: string[];
    typography_style: string;
    components_found: string[];
    aesthetic_classification: string;
    designos_alignment: number;
    recreation_complexity: string;
    key_insights: string[];
  };
}
```
