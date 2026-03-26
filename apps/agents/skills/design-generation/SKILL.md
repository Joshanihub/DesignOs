# Design Generation Skill

## Overview
Transforms text prompts and design briefs into visually compelling, production-ready designs that follow senior design principles and best practices.

## Trigger Rules
- User provides design prompt or description
- AI generation request is initiated
- Template customization is requested
- Design iteration is needed

## Input Schema
```typescript
interface DesignGenerationInput {
  prompt: string;           // User's design description
  mode: 'landing-page' | 'dashboard' | 'portfolio' | 'mobile-app' | 'component';
  style: string;           // Design style (modern, minimal, bold, etc.)
  framework: string;       // Target framework (html, react, vue, etc.)
  industry?: string;       // Industry context for better relevance
  colorTheme?: string;     // Color preference
  brandKit?: BrandKit;     // Brand guidelines if available
  constraints?: DesignConstraints; // Technical constraints
}
```

## Output Schema
```typescript
interface DesignGenerationOutput {
  design: {
    html: string;          // Generated HTML
    css: string;           // Generated CSS
    framework: string;     // Framework-specific code
    assets: Asset[];       // Required assets
  };
  metadata: {
    qualityScore: number;  // 0-100 quality assessment
    accessibilityScore: number; // WCAG compliance score
    performanceScore: number;   // Core Web Vitals prediction
    originalityScore: number;  // Uniqueness assessment
  };
  reasoning: string;       // Design decisions explanation
}
```

## Quality Metrics
1. **Visual Appeal (25%)**: Aesthetic quality, visual hierarchy, balance
2. **Usability (20%)**: User experience, navigation clarity, interaction design
3. **Technical Quality (20%)**: Code quality, performance, accessibility
4. **Originality (15%)**: Creativity, uniqueness, innovation
5. **Brand Consistency (10%)**: Adherence to brand guidelines
6. **Context Relevance (10%)**: Industry and audience appropriateness

## Processing Steps
1. **Prompt Analysis**: Extract design requirements and constraints
2. **Context Research**: Industry trends and best practices analysis
3. **Layout Design**: Create responsive layout following 8pt grid
4. **Visual Design**: Apply color theory and typography principles
5. **Code Generation**: Generate clean, semantic HTML/CSS
6. **Quality Assessment**: Score against 12-point rubric
7. **Optimization**: Performance and accessibility improvements

## Anti-Slop Measures
- Minimum quality score of 80/100 required
- Automatic retry with refined prompts if score < 80
- Semantic HTML5 structure enforced
- WCAG 2.2 AA compliance mandatory
- Performance budgets enforced
- Design principles validation

## Tools Used
- **Web Search**: Industry trends and design inspiration
- **Image Generation**: Custom graphics and hero images
- **Code Analysis**: Performance and accessibility validation
- **Design Libraries**: Component and pattern references

## Error Handling
- Invalid prompts trigger clarification requests
- Low quality scores automatic retry (max 3 attempts)
- Technical constraints validation before generation
- Fallback to templates if generation fails repeatedly

## Learning & Improvement
- Successful designs logged for pattern recognition
- User feedback incorporated into future generations
- Quality rubric updates based on preferences
- New design trends continuously integrated
