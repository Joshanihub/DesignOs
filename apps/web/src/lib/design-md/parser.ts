import { z } from 'zod';

export const DesignTokensSchema = z.object({
  colors: z.record(z.string(), z.string()), // e.g., { primary: '#c9a96e', background: '#040302' }
  typography: z.object({
    fonts: z.record(z.string(), z.string()), // e.g., { display: 'Playfair Display', ui: 'Montserrat' }
    scale: z.record(z.string(), z.string()).optional(), // e.g., { h1: '3rem', p: '1rem' }
  }).optional(),
  spacing: z.record(z.string(), z.string()).optional(),
  radii: z.record(z.string(), z.string()).optional(),
  patterns: z.record(z.string(), z.any()).optional(),
});

export type DesignTokens = z.infer<typeof DesignTokensSchema>;

/**
 * Parses a standard DESIGN.md file into structured design tokens
 */
export function parseDesignMd(markdown: string): DesignTokens {
  const tokens: DesignTokens = {
    colors: {},
    typography: { fonts: {} },
    spacing: {},
    radii: {}
  };

  const lines = markdown.split('\\n');
  let currentSection: 'colors' | 'typography' | 'spacing' | 'radii' | null = null;
  let typographySection: 'fonts' | 'scale' | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Detect sections
    if (trimmed.startsWith('## Colors') || trimmed.startsWith('### Colors')) {
      currentSection = 'colors';
      continue;
    }
    if (trimmed.startsWith('## Typography') || trimmed.startsWith('### Typography')) {
      currentSection = 'typography';
      continue;
    }
    if (currentSection === 'typography' && trimmed.startsWith('### Fonts')) {
      typographySection = 'fonts';
      continue;
    }
    if (currentSection === 'typography' && trimmed.startsWith('### Scale')) {
      typographySection = 'scale';
      continue;
    }
    if (trimmed.startsWith('## Spacing') || trimmed.startsWith('### Spacing')) {
      currentSection = 'spacing';
      continue;
    }
    if (trimmed.startsWith('## Radii') || trimmed.startsWith('### Radii') || trimmed.startsWith('## Border Radius')) {
      currentSection = 'radii';
      continue;
    }

    // Parse list items
    if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
      const match = trimmed.match(/^[-*]\s+\*\*([\w-]+)\*\*\s*:\s*(.*)$/);
      if (match) {
        const key = match[1];
        // Remove trailing backticks or inline code marks
        const value = match[2].replace(/\`/g, '').trim();

        if (currentSection === 'colors') {
          // Extract hex if present
          const hexMatch = value.match(/(#[0-9A-Fa-f]{3,8})/);
          tokens.colors[key] = hexMatch ? hexMatch[1] : value;
        } else if (currentSection === 'typography') {
          if (typographySection === 'fonts') {
            tokens.typography!.fonts[key] = value;
          } else if (typographySection === 'scale') {
            if (!tokens.typography!.scale) tokens.typography!.scale = {};
            tokens.typography!.scale[key] = value;
          } else {
             // Default to fonts if not specified under a sub-header
             tokens.typography!.fonts[key] = value;
          }
        } else if (currentSection === 'spacing') {
          tokens.spacing![key] = value;
        } else if (currentSection === 'radii') {
          tokens.radii![key] = value;
        }
      }
    }
  }

  // Fallback defaults for missing sections to ensure type safety
  if (Object.keys(tokens.colors).length === 0) {
    tokens.colors = {
      dark: '#040302',
      dark2: '#0a0806',
      gold: '#c9a96e',
      text: '#f5f5f5'
    };
  }
  
  if (Object.keys(tokens.typography!.fonts).length === 0) {
    tokens.typography!.fonts = {
      ui: 'Montserrat, system-ui, sans-serif',
      display: 'Playfair Display, serif'
    };
  }

  return tokens;
}
