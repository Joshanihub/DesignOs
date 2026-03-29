---
name: design-critique
trigger_patterns: ['review', 'critique', 'improve', 'score', 'analyze']
output_format: analysis
requires_tools: []
---

## Purpose
Analyze and critique designs with quality scoring, providing actionable feedback for improvements while evaluating against DesignOS standards.

## Evaluation Criteria
- **Visual Design**: Layout, typography, color harmony, visual hierarchy
- **User Experience**: Navigation, interactivity, responsiveness, accessibility
- **Technical Quality**: Code structure, performance, semantic HTML
- **Brand Alignment**: Dark theme consistency, gold accent usage
- **Innovation**: Creativity, originality, modern trends

## Scoring Rubric (0-100)
- **Excellent (90-100)**: Production-ready, exceeds expectations
- **Good (80-89)**: High quality with minor improvements needed
- **Fair (70-79)**: Functional but needs significant improvements
- **Poor (60-69)**: Major issues requiring redesign
- **Fail (0-59)**: Critical flaws, complete overhaul needed

## DesignOS Standards Evaluation
- [ ] Dark theme properly implemented
- [ ] Gold accents used appropriately
- [ ] Responsive design (320px to 2560px)
- [ ] Accessibility compliance (WCAG AA)
- [ ] Performance optimization
- [ ] Semantic HTML structure
- [ ] Modern CSS techniques
- [ ] Interactive functionality

## Implementation
See critique.ts for the implementation.
Provide detailed analysis with specific recommendations.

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
    visual_design: number;
    user_experience: number;
    technical_quality: number;
    brand_alignment: number;
    innovation: number;
    strengths: string[];
    weaknesses: string[];
    detailed_feedback: string;
  };
}
```
