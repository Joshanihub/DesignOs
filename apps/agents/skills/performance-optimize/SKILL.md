---
name: performance-optimize
trigger_patterns: ['fast', 'optimize', 'performance', 'lighthouse', 'speed']
output_format: html
requires_tools: []
---

## Purpose
Optimize website performance for speed, Core Web Vitals, and Lighthouse scores while maintaining DesignOS visual quality.

## Performance Targets
- **Lighthouse Score**: 95+ overall
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

## Optimization Areas
- [ ] Image optimization and lazy loading
- [ ] CSS/JS minification and compression
- [ ] Font loading optimization
- [ ] Critical CSS inlining
- [ ] Resource bundling and code splitting
- [ ] Caching strategies
- [ ] Animation performance

## DesignOS Performance Standards
- Maintain dark theme visual quality
- Preserve gold accent animations efficiently
- Optimize for mobile performance
- Ensure smooth 60fps animations
- Minimize bundle size impact

## Implementation
See optimize.ts for performance optimizations.
Apply modern performance best practices.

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
  performance_metrics?: {
    lighthouse_score: number;
    bundle_size_reduction: number;
    load_time_improvement: number;
    optimizations_applied: string[];
  };
}
```
