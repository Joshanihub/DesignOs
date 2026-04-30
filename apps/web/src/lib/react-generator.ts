import { CanvasNode, FrameNode, TextNode } from '@/store/canvas-store';
import { generateTailwind } from './code-generator';

/**
 * React Component Generator
 * Translates DesignOS nodes into clean, functional React components with Tailwind CSS.
 */
export class ReactGenerator {
  static generateComponent(node: CanvasNode, nodes: Record<string, CanvasNode>): string {
    const componentName = this.pascalCase(node.name || 'Component');
    const jsx = this.renderNode(node, nodes, 0);

    return `import React from 'react';

export const ${componentName} = () => {
  return (
${jsx}
  );
};

export default ${componentName};
`;
  }

  private static renderNode(node: CanvasNode, nodes: Record<string, CanvasNode>, depth: number): string {
    const indent = '  '.repeat(depth + 2);
    const tw = generateTailwind(node);
    
    if (node.type === 'text') {
      const tn = node as TextNode;
      return `${indent}<span className="${tw}">${tn.characters}</span>`;
    }

    if (node.type === 'frame' || node.type === 'group' || node.type === 'component' || node.type === 'instance') {
      const fn = node as FrameNode;
      const children = fn.children
        .map(id => this.renderNode(nodes[id], nodes, depth + 1))
        .filter(Boolean)
        .join('\n');

      const tag = node.type === 'frame' ? 'div' : 'section';
      
      if (children) {
        return `${indent}<${tag} className="${tw}">\n${children}\n${indent}</${tag}>`;
      }
      return `${indent}<${tag} className="${tw}" />`;
    }

    // Default for shapes
    return `${indent}<div className="${tw}" />`;
  }

  private static pascalCase(str: string): string {
    return str
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
  }
}
