import { UniversalAST, UniversalASTNode, TranspiledFiles } from './index';

export function astToHtml(ast: UniversalAST): TranspiledFiles {
  const files: TranspiledFiles = {};

  const css = generateGlobalCss(ast.theme);
  
  // Build the complete HTML string
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${ast.metadata?.name || 'Generated Design'}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
${css}
  </style>
</head>
<body class="bg-[var(--color-background)] text-[var(--color-text)]">
  ${astNodeToHtml(ast.root, ast.components)}
</body>
</html>`;

  files['/index.html'] = {
    code: html
  };

  return files;
}

function generateGlobalCss(theme: any): string {
  let css = `:root {\n`;
  
  if (theme?.colors) {
    Object.entries(theme.colors).forEach(([key, value]) => {
      css += `  --color-${key}: ${value};\n`;
    });
  }
  
  css += `}\n\n`;
  
  if (theme?.typography?.bodyFont) {
    // In a real environment we'd fetch this from Google Fonts or similar
    css += `body {\n  font-family: '${theme.typography.bodyFont}', sans-serif;\n}\n`;
  }

  css += `html, body {\n  min-height: 100%;\n  margin: 0;\n  background: var(--color-background, #09090b);\n  color: var(--color-text, #fafafa);\n}\n\n* { box-sizing: border-box; }\n`;
  
  return css;
}

function astNodeToHtml(node: UniversalASTNode, components: Record<string, UniversalASTNode>, indentLevel = 1): string {
  if (!node) return '';
  const indent = '  '.repeat(indentLevel);
  
  if (node.type === 'text') {
    return `${indent}${node.content || ''}`;
  }

  // If it's a component reference, resolve it and render its contents
  if (node.type === 'component' && node.componentRef && components[node.componentRef]) {
    const componentNode = components[node.componentRef];
    // Pass along props from the reference? For HTML it's tricky, we'll just render the component node
    return astNodeToHtml(componentNode, components, indentLevel);
  }

  // Element
  const tag = node.tag || 'div';
  const propsStr = serializeProps(node.props, node.className, node.style);
  
  const voidElements = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'];
  if (voidElements.includes(tag)) {
     return `${indent}<${tag}${propsStr} />`;
  }

  if (!node.children || node.children.length === 0) {
    return `${indent}<${tag}${propsStr}></${tag}>`;
  }

  const childrenHtml = node.children.map(child => astNodeToHtml(child, components, indentLevel + 1)).join('\n');
  return `${indent}<${tag}${propsStr}>\n${childrenHtml}\n${indent}</${tag}>`;
}

function serializeProps(props: Record<string, any> = {}, className?: string, style?: Record<string, string>): string {
  let parts = [];
  
  if (className) {
    parts.push(`class="${className}"`);
  }
  
  if (style && Object.keys(style).length > 0) {
    const styleStr = Object.entries(style).map(([k, v]) => `${k}: ${v}`).join('; ');
    parts.push(`style="${styleStr}"`);
  }
  
  Object.entries(props).forEach(([key, value]) => {
    if (key === 'className') return; // Handled
    
    // React specific mapping for HTML
    let htmlKey = key;
    if (key === 'htmlFor') htmlKey = 'for';
    
    if (typeof value === 'string') {
      // Escape quotes
      parts.push(`${htmlKey}="${value.replace(/"/g, '&quot;')}"`);
    } else if (typeof value === 'boolean') {
      if (value) parts.push(htmlKey);
    } else {
      parts.push(`${htmlKey}='${JSON.stringify(value)}'`);
    }
  });

  return parts.length > 0 ? ' ' + parts.join(' ') : '';
}
