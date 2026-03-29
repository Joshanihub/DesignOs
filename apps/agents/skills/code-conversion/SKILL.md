---
name: code-conversion
trigger_patterns: ['convert', 'export as', 'give me react', 'format']
output_format: multiple
requires_tools: []
---

## Purpose
Convert HTML designs to multiple frameworks (React, Vue, Angular, Svelte, Next.js) while maintaining DesignOS theme and functionality.

## Supported Conversions
- **React**: Functional components with hooks
- **Vue**: Composition API with TypeScript
- **Angular**: Standalone components with signals
- **Svelte**: Modern Svelte 5 syntax
- **Next.js**: App Router with TypeScript
- **Plain HTML/CSS/JS**: Optimized static files

## Before Converting, Always
1. Analyze the HTML structure and dependencies
2. Identify interactive elements that need framework integration
3. Preserve DesignOS CSS custom properties
4. Maintain responsive design patterns
5. Keep animations and transitions intact

## Framework-Specific Standards
- **React**: Use functional components, TypeScript, proper hooks
- **Vue**: Composition API, `<script setup>`, TypeScript
- **Angular**: Standalone components, signals, TypeScript
- **Svelte**: Modern syntax, TypeScript support
- **Next.js**: App Router, server/client components

## Quality Requirements
- [ ] All interactive elements work in target framework
- [ ] DesignOS theme preserved (--gold, --dark variables)
- [ ] Responsive design maintained
- [ ] TypeScript support where applicable
- [ ] Component structure follows framework best practices
- [ ] Performance optimized for target framework
- [ ] Accessibility features preserved

## Implementation
See convert.ts for the implementation.
Handle framework-specific patterns and optimizations.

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
  converted_code?: {
    [framework: string]: string;
  };
}
```
