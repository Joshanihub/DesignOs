import { DesignTokens } from './parser';

/**
 * Applies structured Design Tokens to an HTML string by injecting/updating
 * the :root CSS variables within a <style data-designos="true"> tag.
 */
export function applyDesignTokensToHtml(html: string, tokens: DesignTokens): string {
  // Generate CSS variables string
  let cssVars = ':root {\\n';
  
  if (tokens.colors) {
    Object.entries(tokens.colors).forEach(([key, value]) => {
      cssVars += `  --color-${key}: ${value};\\n`;
    });
  }

  if (tokens.typography?.fonts) {
    Object.entries(tokens.typography.fonts).forEach(([key, value]) => {
      cssVars += `  --font-${key}: ${value};\\n`;
    });
  }

  if (tokens.typography?.scale) {
    Object.entries(tokens.typography.scale).forEach(([key, value]) => {
      cssVars += `  --text-${key}: ${value};\\n`;
    });
  }

  if (tokens.spacing) {
    Object.entries(tokens.spacing).forEach(([key, value]) => {
      cssVars += `  --spacing-${key}: ${value};\\n`;
    });
  }

  if (tokens.radii) {
    Object.entries(tokens.radii).forEach(([key, value]) => {
      cssVars += `  --radius-${key}: ${value};\\n`;
    });
  }

  cssVars += '}\\n';

  const styleBlock = `<style data-designos="true">\\n${cssVars}</style>`;

  // Replace existing designos style block or append to <head>
  const designOsStyleRegex = /<style data-designos="true">[\s\S]*?<\/style>/i;
  
  if (designOsStyleRegex.test(html)) {
    return html.replace(designOsStyleRegex, styleBlock);
  } else {
    // If no existing block, try to insert before </head>, else prepend
    if (html.includes('</head>')) {
      return html.replace('</head>', `${styleBlock}\\n</head>`);
    } else {
      return `${styleBlock}\\n${html}`;
    }
  }
}
