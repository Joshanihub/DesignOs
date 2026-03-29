---
name: responsive-fix
trigger_patterns: ['mobile', 'responsive', 'breakpoints', 'adapt']
output_format: html
requires_tools: []
---

## Purpose
Fix responsive design issues and ensure proper adaptation across all devices (320px to 2560px) while maintaining DesignOS dark theme.

## Responsive Breakpoints (DesignOS Standard)
- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px
- **Desktop**: 1024px - 1440px
- **Large Desktop**: 1440px - 1920px
- **Ultrawide**: 1920px - 2560px

## Common Issues to Fix
- [ ] Navigation not mobile-friendly
- [ ] Text overflow on small screens
- [ ] Images not responsive
- [ ] Touch targets too small
- [ ] Horizontal scrolling
- [ ] Broken layouts on tablets
- [ ] Poor use of screen real estate

## Mobile-First Approach
- Start with mobile design
- Progressive enhancement for larger screens
- Touch-friendly interactions
- Optimized performance for mobile

## Implementation
See fix.ts for responsive design fixes.
Apply mobile-first responsive design principles.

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
  breakpoints_fixed?: string[];
}
```
