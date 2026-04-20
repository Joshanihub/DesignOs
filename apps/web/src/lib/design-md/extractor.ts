/**
 * Utility to prepare HTML/CSS for AI extraction to generate a DESIGN.md
 * stripping out unnecessary tags, scripts, and heavy inline SVGs to save tokens.
 */
export function prepareHtmlForDesignExtraction(html: string): string {
  if (!html) return '';

  let cleaned = html;

  // Remove scripts
  cleaned = cleaned.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Remove SVGs that are too large (simplifies DOM tokens)
  cleaned = cleaned.replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, '<svg>...</svg>');

  // Remove large base64 images
  cleaned = cleaned.replace(/src="data:image\/[^;]+;base64,[^"]+"/gi, 'src="..."');

  // Strip non-visual metadata like meta tags
  cleaned = cleaned.replace(/<meta\b[^>]*>/gi, '');

  return cleaned;
}

export const DESIGN_MD_SYSTEM_PROMPT = `You are an expert design system architect for DesignOS.
Your task is to analyze the provided HTML/CSS payload and extract its core design system into a standardized DESIGN.md format.

Follow this exact structure for the output:

# Design System

## Colors
Extract the core color palette. Use descriptive names.
- primary: #hex
- background: #hex
- text: #hex

## Typography
### Fonts
- display: Font Name, fallback, serif/sans-serif
- ui: Font Name, fallback, serif/sans-serif

### Scale
- h1: size/line-height
- body: size/line-height

## Spacing
- small: 8px
- medium: 16px

## Radii
- base: 4px
- round: 9999px

Only output the markdown. Do not include introductory text. Enforce the DesignOS "Midnight & Gold" default aesthetic (#040302, #c9a96e) if the design is completely unstyled, otherwise extract exactly what is in the code.`;
