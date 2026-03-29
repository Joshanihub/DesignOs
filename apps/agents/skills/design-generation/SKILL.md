---
name: design-generation
trigger_patterns: ['generate', 'create', 'design', 'build', 'make me', 'I want']
output_format: html
requires_tools: []
---

## Purpose
Generate a complete, production-quality HTML design from natural language using the DesignOS dark theme with gold accents.

## Before Generating, Always
1. Identify the design TYPE (landing/dashboard/ecommerce/portfolio/etc)
2. Identify the INDUSTRY from context clues
3. Identify the AESTHETIC STYLE desired (or choose one that fits)
4. Identify the COLOR DIRECTION (dark with gold accents for DesignOS)
5. Identify any TECHNICAL CONSTRAINTS (mobile-only, no JS, etc)

## DesignOS Standards Compliance
- **Theme**: Dark backgrounds (`--dark`, `--dark2`) with gold accents (`--gold`, `--gold-light`)
- **Typography**: Clear hierarchy with distinctive fonts
- **Layout**: Creative composition with visual interest
- **Animation**: Smooth entrances and meaningful hover states
- **Interactivity**: All buttons work, menus toggle, forms respond
- **Responsiveness**: Works 320px to 2560px using DesignOS breakpoints
- **Content**: Real copy, no Lorem Ipsum
- **Code Quality**: Clean, semantic HTML5 with modern CSS

## Quality Checklist (must score 8/10 on each)
- [ ] Typography: Distinctive fonts, clear hierarchy, correct scale
- [ ] Layout: Creative composition, visual interest, not boring
- [ ] Color: Cohesive palette, correct contrast, brand-appropriate
- [ ] Animation: Smooth entrances, meaningful hover states
- [ ] Interactivity: All buttons work, menus toggle, forms respond
- [ ] Responsiveness: Works 320px to 2560px
- [ ] Content: Real copy, no Lorem Ipsum
- [ ] Code Quality: Clean, semantic HTML5

## Implementation
See generate.ts for the implementation.
Call the generation function with the enriched context object.

## Output Format
```typescript
{
  success: boolean;
  html: string;
  metadata: {
    title: string;
    description: string;
    tags: string[];
    framework: 'html';
    score: number;
  };
  score: number;
  suggestions: string[];
  tools_used: string[];
  execution_time: number;
}
```
