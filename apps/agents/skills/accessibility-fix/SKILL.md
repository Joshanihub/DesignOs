---
name: accessibility-fix
trigger_patterns: ['fix', 'repair', 'broken', 'accessibility', 'a11y']
output_format: html
requires_tools: []
---

## Purpose
Fix accessibility issues and ensure WCAG AA compliance in HTML designs while maintaining DesignOS dark theme standards.

## Before Fixing, Always
1. Run accessibility audit to identify violations
2. Prioritize fixes by impact (critical, serious, moderate, minor)
3. Maintain visual design integrity
4. Preserve DesignOS dark theme with gold accents
5. Test keyboard navigation patterns

## WCAG AA Compliance Checklist
- [ ] Color contrast: 4.5:1 for normal text, 3:1 for large text
- [ ] Alt text: All images have descriptive alt attributes
- [ ] ARIA labels: Interactive elements have accessible names
- [ ] Keyboard navigation: All interactive elements reachable via Tab
- [ ] Focus indicators: Visible focus states for all interactive elements
- [ ] Semantic HTML: Proper heading structure and landmark roles
- [ ] Form labels: All form inputs have proper labels
- [ ] Screen reader: Content readable by screen readers

## DesignOS Accessibility Standards
- Maintain dark theme with proper contrast ratios
- Gold accents must meet accessibility standards
- Focus indicators should use gold color scheme
- Skip navigation links for keyboard users
- Reduced motion support for accessibility preferences

## Implementation
See fix.ts for the implementation.
Apply fixes systematically and validate each change.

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
    accessibility_issues_fixed: number;
  };
  score?: number;
  suggestions?: string[];
  tools_used?: string[];
  execution_time?: number;
}
```
