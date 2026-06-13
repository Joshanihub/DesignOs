import { UniversalAST, UniversalASTNode, TranspiledFiles } from './index';

export function astToReact(ast: UniversalAST): TranspiledFiles {
  const files: TranspiledFiles = {};

  // 1. Generate theme CSS — no @tailwind directives (handled by CDN in PreviewSandbox)
  files['/styles.css'] = { code: generateGlobalCss(ast.theme) };

  // 2. Generate each named component
  Object.entries(ast.components || {}).forEach(([name, node]) => {
    files[`/components/${name}.tsx`] = { code: generateComponentFile(name, node, ast.components || {}) };
  });

  // 3. Generate App.tsx
  files['/App.tsx'] = { code: generateAppFile(ast) };

  return files;
}

function generateGlobalCss(theme: any): string {
  let css = ':root {\n';
  if (theme?.colors) {
    Object.entries(theme.colors).forEach(([key, value]) => {
      css += `  --color-${key}: ${value};\n`;
    });
  }
  css += '}\n\nhtml, body {\n';
  css += '  background-color: var(--color-background, #09090b);\n';
  css += '  color: var(--color-text, #fafafa);\n';
  css += '  margin: 0;\n  padding: 0;\n';
  if (theme?.typography?.bodyFont) {
    css += `  font-family: '${theme.typography.bodyFont}', Inter, system-ui, -apple-system, sans-serif;\n`;
  }
  css += '}\n\n* { box-sizing: border-box; }\n';
  return css;
}

function generateAppFile(ast: UniversalAST): string {
  const componentNames = Object.keys(ast.components || {});
  const componentImports = componentNames
    .map(name => `import { ${name} } from './components/${name}';`)
    .join('\n');

  const rootJsx = astNodeToJsx(ast.root, ast.components || {}, 2);

  return `import React, { useState } from 'react';
${componentImports}
import './styles.css';

export default function App() {
  return (
    <div className="min-h-screen">
${rootJsx}
    </div>
  );
}
`;
}

function generateComponentFile(
  name: string,
  node: UniversalASTNode,
  components: Record<string, UniversalASTNode>
): string {
  const componentImports = collectComponentRefs(node, components)
    .filter(ref => ref !== name)
    .map(ref => `import { ${ref} } from './${ref}';`)
    .join('\n');
  const jsx = astNodeToJsx(node, components, 2);
  return `import React, { useState } from 'react';
${componentImports ? `${componentImports}\n` : ''}

export function ${name}(props: any) {
  return (
${jsx}
  );
}
`;
}

function astNodeToJsx(
  node: UniversalASTNode,
  components: Record<string, UniversalASTNode>,
  indentLevel = 0
): string {
  if (!node) return '';
  const indent = '  '.repeat(indentLevel);

  if (node.type === 'text') {
    const content = String(node.content || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `${indent}${content}`;
  }

  if (node.type === 'component') {
    if (!node.componentRef) return '';
    const propsStr = serializeProps(node.props, node.className, node.style);
    const children = (node.children || []).filter(Boolean);
    if (children.length === 0) {
      return `${indent}<${node.componentRef}${propsStr} />`;
    }
    const childrenJsx = children
      .map(child => astNodeToJsx(child, components, indentLevel + 1))
      .filter(s => s.trim() !== '')
      .join('\n');
    return `${indent}<${node.componentRef}${propsStr}>\n${childrenJsx}\n${indent}</${node.componentRef}>`;
  }

  // Element node
  const tag = node.tag || 'div';
  const propsStr = serializeProps(node.props, node.className, node.style);

  const voidElements = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr'
  ]);

  if (voidElements.has(tag)) {
    return `${indent}<${tag}${propsStr} />`;
  }

  const children = (node.children || []).filter(Boolean);
  if (children.length === 0) {
    return `${indent}<${tag}${propsStr}></${tag}>`;
  }

  const childrenJsx = children
    .map(child => astNodeToJsx(child, components, indentLevel + 1))
    .filter(s => s.trim() !== '')
    .join('\n');
  return `${indent}<${tag}${propsStr}>\n${childrenJsx}\n${indent}</${tag}>`;
}

// HTML → JSX attribute name overrides
function collectComponentRefs(
  node: UniversalASTNode,
  components: Record<string, UniversalASTNode>,
  seen = new Set<string>()
): string[] {
  if (!node) return [];

  if (node.type === 'component' && node.componentRef) {
    const refs = seen.has(node.componentRef) ? [] : [node.componentRef];
    seen.add(node.componentRef);
    return [
      ...refs,
      ...collectComponentRefs(components[node.componentRef], components, seen),
      ...(node.children || []).flatMap(child => collectComponentRefs(child, components, seen)),
    ];
  }

  return (node.children || []).flatMap(child => collectComponentRefs(child, components, seen));
}

const ATTR_MAP: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing',
  rowspan: 'rowSpan',
  colspan: 'colSpan',
  usemap: 'useMap',
  frameborder: 'frameBorder',
  contenteditable: 'contentEditable',
  crossorigin: 'crossOrigin',
  datetime: 'dateTime',
  enctype: 'encType',
  accesskey: 'accessKey',
  autofocus: 'autoFocus',
  autocomplete: 'autoComplete',
  novalidate: 'noValidate',
};

function serializeProps(
  props: Record<string, any> = {},
  className?: string,
  style?: Record<string, string>
): string {
  const parts: string[] = [];

  if (className) {
    parts.push(`className="${className}"`);
  }

  if (style && Object.keys(style).length > 0) {
    // Convert kebab-case style keys to camelCase for React
    const reactStyle: Record<string, string> = {};
    Object.entries(style).forEach(([k, v]) => {
      const camel = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      reactStyle[camel] = v;
    });
    parts.push(`style={${JSON.stringify(reactStyle)}}`);
  }

  Object.entries(props).forEach(([key, value]) => {
    if (key === 'class' || key === 'className') return;
    const jsxKey = ATTR_MAP[key.toLowerCase()] || key;

    if (typeof value === 'string') {
      parts.push(`${jsxKey}="${value.replace(/"/g, '&quot;')}"`);
    } else if (typeof value === 'boolean') {
      if (value) parts.push(jsxKey);
    } else if (value !== null && value !== undefined) {
      parts.push(`${jsxKey}={${JSON.stringify(value)}}`);
    }
  });

  return parts.length > 0 ? ' ' + parts.join(' ') : '';
}
