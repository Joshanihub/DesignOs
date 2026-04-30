import { CanvasNode, FrameNode, TextNode, VectorNode } from '@/store/canvas-store';

// Export types for the export system
export interface ExportOptions {
  format: 'html' | 'react' | 'vue' | 'nextjs' | 'zip' | 'figma' | 'sketch';
  includeAssets?: boolean;
  minify?: boolean;
  inlineStyles?: boolean;
}

export interface ProjectData {
  id: string;
  name: string;
  htmlcontent: string;
  cssContent?: string;
  jsContent?: string;
  assets?: Array<{
    name: string;
    url: string;
    type: string;
  }>;
}

export interface SupportedFormat {
  value: string;
  label: string;
  description: string;
  extensions?: string[];
}

export function exportToSVG(node: CanvasNode, nodes: Record<string, CanvasNode>): string {
  const width = node.width;
  const height = node.height;
  
  let content = '';

  function renderNode(id: string): string {
    const n = nodes[id];
    if (!n || !n.visible) return '';

    let svg = '';
    const x = n.x;
    const y = n.y;
    const w = n.width;
    const h = n.height;
    const fill = n.fills.find(f => f.visible)?.color || 'none';
    const stroke = n.strokes.find(f => f.visible);
    const strokeAttr = stroke ? `stroke="${stroke.color}" stroke-width="${stroke.width}"` : '';

    if (n.type === 'rectangle') {
      svg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${strokeAttr} rx="${(n as any).cornerRadius || 0}" />`;
    } else if (n.type === 'ellipse') {
      svg = `<ellipse cx="${x + w/2}" cy="${y + h/2}" rx="${w/2}" ry="${h/2}" fill="${fill}" ${strokeAttr} />`;
    } else if (n.type === 'text') {
      const tn = n as TextNode;
      svg = `<text x="${x}" y="${y + tn.fontSize}" font-family="${tn.fontFamily}" font-size="${tn.fontSize}" font-weight="${tn.fontWeight}" fill="${fill}">${tn.characters}</text>`;
    } else if (n.type === 'frame' || n.type === 'group' || n.type === 'component' || n.type === 'instance') {
      const fn = n as FrameNode;
      const childrenSvg = fn.children.map(renderNode).join('\n');
      svg = `<g transform="translate(${x}, ${y})">\n${childrenSvg}\n</g>`;
    }

    return svg;
  }

  if (node.type === 'frame' || node.type === 'component' || node.type === 'instance') {
     const fn = node as FrameNode;
     content = fn.children.map(renderNode).join('\n');
  } else {
     content = renderNode(node.id);
  }

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
${content}
</svg>`;
}

export function downloadFile(content: string, fileName: string, contentType: string) {
  const a = document.createElement("a");
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
}

// Export functions for the export panel
export function getSupportedFormats(): SupportedFormat[] {
  return [
    {
      value: 'html',
      label: 'HTML',
      description: 'Static HTML with CSS and JavaScript',
      extensions: ['.html']
    },
    {
      value: 'react',
      label: 'React',
      description: 'React component with TypeScript',
      extensions: ['.tsx']
    },
    {
      value: 'vue',
      label: 'Vue',
      description: 'Vue 3 component with Composition API',
      extensions: ['.vue']
    },
    {
      value: 'nextjs',
      label: 'Next.js',
      description: 'Next.js page with App Router',
      extensions: ['.tsx']
    },
    {
      value: 'zip',
      label: 'ZIP Package',
      description: 'Complete project with all assets',
      extensions: ['.zip']
    },
    {
      value: 'figma',
      label: 'Figma',
      description: 'Figma design file format',
      extensions: ['.fig']
    },
    {
      value: 'sketch',
      label: 'Sketch',
      description: 'Sketch design file format',
      extensions: ['.sketch']
    }
  ];
}

export async function exportProject(project: ProjectData, options: ExportOptions): Promise<void> {
  // Simulate export process
  console.log('Exporting project:', project.name, 'as', options.format);
  
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Generate content based on format
  let content = '';
  let fileName = `${project.name}.${options.format}`;
  let contentType = 'text/plain';
  
  switch (options.format) {
    case 'html':
      content = generateHTML(project, options);
      contentType = 'text/html';
      fileName = `${project.name}.html`;
      break;
    case 'react':
      content = generateReact(project, options);
      contentType = 'text/typescript';
      fileName = `${project.name}.tsx`;
      break;
    case 'vue':
      content = generateVue(project, options);
      contentType = 'text/vue';
      fileName = `${project.name}.vue`;
      break;
    case 'nextjs':
      content = generateNextJS(project, options);
      contentType = 'text/typescript';
      fileName = `${project.name}.tsx`;
      break;
    default:
      content = project.htmlcontent;
      contentType = 'text/html';
  }
  
  downloadFile(content, fileName, contentType);
}

function generateHTML(project: ProjectData, options: ExportOptions): string {
  let html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n`;
  html += `  <meta charset="UTF-8">\n`;
  html += `  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n`;
  html += `  <title>${project.name}</title>\n`;
  
  if (options.inlineStyles && project.cssContent) {
    html += `  <style>\n${project.cssContent}\n  </style>\n`;
  }
  html += `</head>\n<body>\n`;
  html += project.htmlcontent;
  
  if (!options.inlineStyles && project.cssContent) {
    html += `\n  <style>\n${project.cssContent}\n  </style>\n`;
  }
  
  if (project.jsContent) {
    html += `\n  <script>\n${project.jsContent}\n  </script>\n`;
  }
  
  html += `\n</body>\n</html>`;
  
  return html;
}

function generateReact(project: ProjectData, options: ExportOptions): string {
  return `import React from 'react';

export default function ${project.name.replace(/[^a-zA-Z0-9]/g, '')}() {
  return (
    <div>
      ${project.htmlcontent.replace(/class=/g, 'className=')}
    </div>
  );
}`;
}

function generateVue(project: ProjectData, options: ExportOptions): string {
  return `<template>
  <div>
    ${project.htmlcontent}
  </div>
</template>

<script setup lang="ts">
// Vue 3 Composition API
</script>

<style scoped>
${project.cssContent || ''}
</style>`;
}

function generateNextJS(project: ProjectData, options: ExportOptions): string {
  return `import React from 'react';

export default function ${project.name.replace(/[^a-zA-Z0-9]/g, '')}Page() {
  return (
    <div>
      ${project.htmlcontent.replace(/class=/g, 'className=')}
    </div>
  );
}`;
}
