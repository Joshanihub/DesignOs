import { UniversalAST, UniversalASTNode, TranspiledFiles } from './index';

export function astToVue(ast: UniversalAST): TranspiledFiles {
  const files: TranspiledFiles = {};

  // 1. Generate Global CSS
  files['/styles.css'] = {
    code: generateGlobalCss(ast.theme)
  };

  // 2. Generate reusable components
  Object.entries(ast.components || {}).forEach(([name, node]) => {
    files[`/components/${name}.vue`] = {
      code: generateComponentFile(name, node, ast.components || {})
    };
  });

  // 3. Generate App.vue (Main Entry Point)
  files['/App.vue'] = {
    code: generateAppFile(ast)
  };

  // Main entry file for Vue
  files['/main.js'] = {
    code: `import { createApp } from 'vue'
import App from './App.vue'
import './styles.css'

createApp(App).mount('#app')`
  };

  return files;
}

function generateGlobalCss(theme: any): string {
  let css = `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n:root {\n`;
  if (theme?.colors) {
    Object.entries(theme.colors).forEach(([key, value]) => {
      css += `  --color-${key}: ${value};\n`;
    });
  }
  css += `}\n\nbody {\n  background-color: var(--color-background, #ffffff);\n  color: var(--color-text, #000000);\n`;
  if (theme?.typography?.bodyFont) {
    css += `  font-family: '${theme.typography.bodyFont}', sans-serif;\n`;
  }
  css += `}\n`;
  return css;
}

function generateAppFile(ast: UniversalAST): string {
  const componentImports = Object.keys(ast.components || {})
    .map(name => `import ${name} from './components/${name}.vue';`)
    .join('\n');

  const rootHtml = astNodeToVueHtml(ast.root);

  return `<template>
  <div class="app-container min-h-screen">
    ${rootHtml}
  </div>
</template>

<script setup>
${componentImports}
</script>
`;
}

function generateComponentFile(
  name: string,
  node: UniversalASTNode,
  components: Record<string, UniversalASTNode>
): string {
  const html = astNodeToVueHtml(node);
  const componentImports = collectComponentRefs(node, components)
    .filter(ref => ref !== name)
    .map(ref => `import ${ref} from './${ref}.vue';`)
    .join('\n');
  
  return `<template>
${html}
</template>

<script setup>
${componentImports}
</script>
`;
}

function astNodeToVueHtml(node: UniversalASTNode, indentLevel = 1): string {
  if (!node) return '';
  const indent = '  '.repeat(indentLevel);
  
  if (node.type === 'text') {
    return `${indent}${node.content || ''}`;
  }

  if (node.type === 'component') {
    const propsStr = serializeProps(node.props, node.className, node.style);
    if (!node.children || node.children.length === 0) {
      return `${indent}<${node.componentRef}${propsStr} />`;
    }
    const childrenHtml = node.children.map(child => astNodeToVueHtml(child, indentLevel + 1)).join('\n');
    return `${indent}<${node.componentRef}${propsStr}>\n${childrenHtml}\n${indent}</${node.componentRef}>`;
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

  const childrenHtml = node.children.map(child => astNodeToVueHtml(child, indentLevel + 1)).join('\n');
  return `${indent}<${tag}${propsStr}>\n${childrenHtml}\n${indent}</${tag}>`;
}

function serializeProps(props: Record<string, any> = {}, className?: string, style?: Record<string, string>): string {
  let parts = [];
  
  if (className) {
    parts.push(`class="${className}"`);
  }
  
  if (style && Object.keys(style).length > 0) {
    // Basic conversion from object to string for Vue
    const styleStr = Object.entries(style).map(([k, v]) => `${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v}`).join('; ');
    parts.push(`style="${styleStr}"`);
  }
  
  Object.entries(props).forEach(([key, value]) => {
    if (key === 'class' || key === 'className') return;
    
    // Vue uses v-bind or : for dynamic props, but we output static here
    if (typeof value === 'string') {
      parts.push(`${key}="${value}"`);
    } else if (typeof value === 'boolean') {
      if (value) parts.push(key);
    } else {
      parts.push(`:${key}='${JSON.stringify(value)}'`);
    }
  });

  return parts.length > 0 ? ' ' + parts.join(' ') : '';
}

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
