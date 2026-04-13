import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export interface ExportOptions {
  format: 'html' | 'react' | 'vue' | 'nextjs' | 'angular' | 'svelte' | 'zip' | 'png' | 'pdf' | 'figma' | 'sketch';
  includeAssets?: boolean;
  minify?: boolean;
  inlineStyles?: boolean;
  framework?: 'html' | 'react' | 'vue' | 'nextjs' | 'angular' | 'svelte';
  imageQuality?: 'low' | 'medium' | 'high' | 'ultra';
  pdfOptions?: {
    format: 'A4' | 'Letter' | 'Legal' | 'Tabloid';
    orientation: 'portrait' | 'landscape';
    margin?: 'normal' | 'narrow' | 'wide';
  };
}

export interface ProjectData {
  htmlcontent: string;
  cssContent?: string;
  jsContent?: string;
  componentTree?: any;
  designTokens?: any;
  framework?: string;
  assets?: string[];
}

class ExportEngine {
  private project: ProjectData;

  constructor(project: ProjectData) {
    this.project = project;
  }

  async export(options: ExportOptions): Promise<void> {
    switch (options.format) {
      case 'html':
        await this.exportHTML(options);
        break;
      case 'react':
        await this.exportReact(options);
        break;
      case 'vue':
        await this.exportVue(options);
        break;
      case 'nextjs':
        await this.exportNextJS(options);
        break;
      case 'angular':
        await this.exportAngular(options);
        break;
      case 'svelte':
        await this.exportSvelte(options);
        break;
      case 'zip':
        await this.exportZip(options);
        break;
      case 'png':
        await this.exportPNG(options);
        break;
      case 'pdf':
        await this.exportPDF(options);
        break;
      case 'figma':
        await this.exportFigma(options);
        break;
      case 'sketch':
        await this.exportSketch(options);
        break;
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  private async exportHTML(options: ExportOptions): Promise<void> {
    const htmlContent = this.project.htmlcontent || '';
    
    let html = htmlContent;
    
    if (options.inlineStyles) {
      html = html.replace('</head>', `  <style>\n/* Styles would be extracted from componentTree */\n  </style>\n</head>`);
    }
    
    if (this.project.componentTree) {
      html = html.replace('</body>', `  <script>\n/* JavaScript would be extracted from componentTree */\n  </script>\n</body>`);
    }

    if (options.minify) {
      html = this.minifyHTML(html);
    }

    const blob = new Blob([html], { type: 'text/html' });
    saveAs(blob, 'index.html');
  }

  private async exportReact(options: ExportOptions): Promise<void> {
    const htmlContent = this.project.htmlcontent || '';
    
    // Convert HTML to JSX
    const jsxContent = this.htmlToJSX(htmlContent);
    
    // Create React component
    const reactComponent = `import React from 'react';\nimport './styles.css';

const Component = () => {
  return (
    ${jsxContent}
  );
};

export default Component;`;

    // Create CSS file
    const cssFile = this.project.cssContent || '';

    // Create package.json
    const packageJson = {
      name: 'exported-component',
      version: '1.0.0',
      dependencies: {
        react: '^18.0.0',
        'react-dom': '^18.0.0',
      },
      devDependencies: {
        '@types/react': '^18.0.0',
        '@types/react-dom': '^18.0.0',
        typescript: '^5.0.0',
      },
    };

    const zip = new JSZip();
    zip.file('Component.tsx', reactComponent);
    if (cssFile) {
      zip.file('styles.css', cssFile);
    }
    zip.file('package.json', JSON.stringify(packageJson, null, 2));

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'react-component.zip');
  }

  private async exportVue(options: ExportOptions): Promise<void> {
    const htmlContent = this.project.htmlcontent || '';
    
    // Create Vue component
    const vueComponent = `<template>
${this.indentHTML(htmlContent, 2)}
</template>

<style scoped>
/* CSS styles would be extracted from componentTree */
</style>

<script>
export default {
  name: 'ExportedComponent'
}
</script>`;

    const blob = new Blob([vueComponent], { type: 'text/plain' });
    saveAs(blob, 'Component.vue');
  }

  private async exportAngular(options: ExportOptions): Promise<void> {
    const htmlContent = this.project.htmlcontent || '';
    
    // Convert HTML to Angular template
    const angularTemplate = this.htmlToAngularTemplate(htmlContent);
    
    // Create Angular component
    const angularComponent = `import { Component } from '@angular/core';
\nimport './styles.css';

@Component({
  selector: 'app-root',
  template: \`
${angularTemplate}
\`,
  styles: ['/* CSS styles would be extracted from componentTree */']
})
export class AppComponent {
  constructor() {
    // JavaScript would be extracted from componentTree
  }
}`

    // Create package.json for Angular
    const packageJson = {
      name: 'angular-export',
      version: '1.0.0',
      dependencies: {
        '@angular/core': '^18.0.0',
        '@angular/common': '^18.0.0',
        '@angular/router': '^18.0.0',
        '@angular/forms': '^18.0.0',
        'zone.js': '^0.14.0'
      },
      devDependencies: {
        '@angular/cli': '^18.0.0',
        '@types/node': '^20.0.0',
        'typescript': '^5.0.0',
        '@angular/builders': '^18.0.0'
      },
    };

    const zip = new JSZip();
    zip.file('src/app/app.component.ts', angularComponent);
    if (this.project.componentTree) {
      zip.file('src/app/app.css', '/* CSS styles would be extracted from componentTree */');
    }
    zip.file('package.json', JSON.stringify(packageJson, null, 2));

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'angular-component.zip');
  }

  private async exportSvelte(options: ExportOptions): Promise<void> {
    const htmlContent = this.project.htmlcontent || '';
    
    // Create Svelte component
    const svelteComponent = `<script>
      export let name = 'ExportedComponent';
    </script>

<style>
  /* CSS styles would be extracted from componentTree */
</style>

${htmlContent}

`

    const blob = new Blob([svelteComponent], { type: 'text/plain' });
    saveAs(blob, 'Component.svelte');
  }

  private async exportPNG(options: ExportOptions): Promise<void> {
    // In a real implementation, this would use html2canvas or similar
    // For now, we'll create a placeholder
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      console.error('Could not get canvas context');
      return;
    }
    
    // Set canvas size based on content
    canvas.width = 1920;
    canvas.height = 1080;
    
    // Draw a placeholder image
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#333';
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('DesignOS Export', canvas.width / 2, canvas.height / 2);
    
    canvas.toBlob((blob) => {
      if (blob) {
        saveAs(blob, 'design-export.png');
      }
    }, 'image/png');
  }

  private async exportPDF(options: ExportOptions): Promise<void> {
    // In a real implementation, this would use a PDF library like jsPDF
    // For now, we'll create a simple text-based PDF
    const htmlContent = this.project.htmlcontent || '';
    
    // Create a simple PDF-like text file
    let pdfContent = 'DesignOS Design Export\n';
    pdfContent += '========================\n\n';
    pdfContent += 'Generated: ' + new Date().toLocaleString() + '\n\n';
    
    if (htmlContent) {
      pdfContent += 'HTML Content:\n';
      pdfContent += '-----------\n';
      pdfContent += htmlContent.substring(0, 1000) + '\n\n';
    }
    
    if (this.project.componentTree) {
      pdfContent += 'CSS Styles:\n';
      pdfContent += '-----------\n';
      pdfContent += '/* CSS styles would be extracted from componentTree */\n\n';
    }
    
    if (this.project.componentTree) {
      pdfContent += 'JavaScript:\n';
      pdfContent += '-----------\n';
      pdfContent += '/* JavaScript would be extracted from componentTree */\n\n';
    }
    
    const blob = new Blob([pdfContent], { type: 'text/plain' });
    saveAs(blob, 'design-export.txt');
  }

  private htmlToAngularTemplate(html: string): string {
    return html
      .replace(/class=/g, 'class=')
      .replace(/\[([a-zA-Z-]+)=/g, '[$1]="$2"')
      .replace(/\{([^}]+)\}/g, '[$1]')
      .replace(/<!--.*?-->/gs, '')
      .replace(/\s+/g, ' ');
  }

  private async exportNextJS(options: ExportOptions): Promise<void> {
    const htmlContent = this.project.htmlcontent || '';
    
    // Convert HTML to JSX for Next.js
    const jsxContent = this.htmlToJSX(htmlContent);
    
    // Create Next.js page
    const nextjsPage = `import React from 'react';\nimport './styles.module.css';

const Page = () => {
  return (
    <>
      ${jsxContent}
    </>
  );
};

export default Page;`;

    // Create CSS module
    const cssModule = this.project.cssContent ? this.project.cssContent.replace(/\.([a-zA-Z-]+)/g, '.[&.$1]') : '';

    // Create package.json
    const packageJson = {
      name: 'nextjs-export',
      version: '1.0.0',
      dependencies: {
        next: '^14.0.0',
        react: '^18.0.0',
        'react-dom': '^18.0.0',
      },
      devDependencies: {
        '@types/node': '^20.0.0',
        '@types/react': '^18.0.0',
        '@types/react-dom': '^18.0.0',
        typescript: '^5.0.0',
      },
    };

    const zip = new JSZip();
    zip.file('pages/index.tsx', nextjsPage);
    zip.file('pages/styles.module.css', '/* CSS module styles would be extracted from componentTree */');
    zip.file('package.json', JSON.stringify(packageJson, null, 2));

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'nextjs-export.zip');
  }

  private async exportZip(options: ExportOptions): Promise<void> {
    const htmlContent = this.project.htmlcontent || '';
    
    const zip = new JSZip();
    
    // Add HTML file
    zip.file('index.html', htmlContent);
    
    // Add CSS file if exists
    if (this.project.componentTree) {
      zip.file('styles.css', '/* CSS styles would be extracted from componentTree */');
    }
    
    // Add JS file if exists
    if (this.project.componentTree) {
      zip.file('script.js', '/* JavaScript would be extracted from componentTree */');
    }
    
    // Add assets if requested
    if (options.includeAssets && this.project.assets) {
      const assetsFolder = zip.folder('assets');
      this.project.assets.forEach((asset, index) => {
        if (assetsFolder) {
          assetsFolder.file(`asset-${index}.png`, asset);
        }
      });
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'project.zip');
  }

  private async exportFigma(options: ExportOptions): Promise<void> {
    // Convert design tokens to Figma format
    const figmaData = {
      version: '1.0',
      document: {
        id: '0:0',
        name: 'Exported Design',
        type: 'DOCUMENT',
        children: [
          {
            id: '1:2',
            name: 'Main Frame',
            type: 'FRAME',
            children: this.convertToFigmaNodes(this.project.componentTree),
            backgroundColor: this.project.designTokens?.colors?.primary || '#FFFFFF',
          },
        ],
      },
      components: {},
      styles: this.convertToFigmaStyles(this.project.designTokens),
      schemaVersion: 0,
    };

    const blob = new Blob([JSON.stringify(figmaData, null, 2)], { type: 'application/json' });
    saveAs(blob, 'design.fig');
  }

  private async exportSketch(options: ExportOptions): Promise<void> {
    // Convert to Sketch format (simplified)
    const sketchData = {
      class: 'document',
      assets: {
        _class: 'assetCollection',
        name: 'Assets',
        assets: [],
      },
      colors: this.convertToSketchColors(this.project.designTokens),
      gradients: {},
      images: {},
      layerStyles: {},
      layerTextStyles: {},
      pages: [
        {
          _class: 'page',
          name: 'Page 1',
          layers: [this.convertToSketchLayer(this.project.componentTree)],
        },
      ],
      user: {
        document: {},
      },
    };

    const blob = new Blob([JSON.stringify(sketchData, null, 2)], { type: 'application/json' });
    saveAs(blob, 'design.sketch');
  }

  // Helper methods
  private htmlToJSX(html: string): string {
    return html
      .replace(/class=/g, 'className=')
      .replace(/for=/g, 'htmlFor=')
      .replace(/tabindex=/g, 'tabIndex=')
      .replace(/readonly=/g, 'readOnly=')
      .replace(/<!--.*?-->/gs, '')
      .replace(/(\w+)="([^"]*)"/g, (match: string, attr: string, value: string) => {
        if (attr === 'style') {
          const styleObj = value.split(';').reduce((acc: Record<string, string>, style: string) => {
            const [property, val] = style.split(':').map((s: string) => s.trim());
            if (property && val) {
              const camelCase = property.replace(/-([a-z])/g, (g: string) => g[1].toUpperCase());
              acc[camelCase] = val;
            }
            return acc;
          }, {} as any);
            return `style={${JSON.stringify(styleObj)}}`;
          }
          return match;
        });
  }

  private minifyHTML(html: string): string {
    return html
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .replace(/^\s+|\s+$/g, '');
  }

  private indentHTML(html: string, spaces: number): string {
    const indent = ' '.repeat(spaces);
    return html.split('\n').map(line => indent + line).join('\n');
  }

  private convertToFigmaNodes(tree: any): any[] {
    // Simplified conversion - in real implementation would be more complex
    return [];
  }

  private convertToFigmaStyles(tokens: any): any {
    // Convert design tokens to Figma styles
    return {};
  }

  private convertToSketchColors(tokens: any): any[] {
    // Convert design tokens to Sketch colors
    return [];
  }

  private convertToSketchLayer(tree: any): any {
    // Convert component tree to Sketch layer
    return {
      _class: 'group',
      name: 'Main Group',
      layers: [],
    };
  }
}

export const exportProject = async (project: ProjectData, options: ExportOptions): Promise<void> => {
  const engine = new ExportEngine(project);
  await engine.export(options);
};

export const getSupportedFormats = () => [
  { value: 'html', label: 'HTML', description: 'Export as static HTML file' },
  { value: 'react', label: 'React', description: 'Export as React component' },
  { value: 'vue', label: 'Vue', description: 'Export as Vue component' },
  { value: 'nextjs', label: 'Next.js', description: 'Export as Next.js page' },
  { value: 'angular', label: 'Angular', description: 'Export as Angular component' },
  { value: 'svelte', label: 'Svelte', description: 'Export as Svelte component' },
  { value: 'zip', label: 'ZIP Archive', description: 'Export all files as ZIP' },
  { value: 'png', label: 'PNG Image', description: 'Export as PNG image' },
  { value: 'pdf', label: 'PDF Document', description: 'Export as PDF document' },
  { value: 'figma', label: 'Figma', description: 'Export as Figma file' },
  { value: 'sketch', label: 'Sketch', description: 'Export as Sketch file' },
];
