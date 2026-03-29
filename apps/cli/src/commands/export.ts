import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
import path from 'path';
import { z } from 'zod';

const ExportOptionsSchema = z.object({
  format: z.enum(['html', 'react', 'vue', 'css', 'figma']),
  output: z.string(),
  minify: z.boolean().optional(),
  responsive: z.boolean().optional(),
});

export async function exportCommand(input: string, options: any) {
  try {
    const validatedOptions = ExportOptionsSchema.parse(options);
    
    console.log(chalk.blue('📤 DesignOS CLI Export'));
    console.log(chalk.gray(`Exporting: "${input}"`));
    console.log();

    // Check if input exists
    const inputPath = path.resolve(input);
    const exists = await fs.pathExists(inputPath);
    
    if (!exists) {
      console.error(chalk.red(`❌ Input path does not exist: ${inputPath}`));
      process.exit(1);
    }

    const spinner = ora('Exporting design...').start();

    try {
      // Read input file(s)
      const designData = await readDesignData(inputPath);
      
      // Convert based on format
      const exportedData = await convertDesign(designData, validatedOptions);
      
      // Save exported data
      await saveExportedData(exportedData, validatedOptions);
      
      spinner.succeed('Export completed successfully!');
      console.log(chalk.green(`✅ Export saved to ${validatedOptions.output}`));
      
      // Show next steps
      console.log();
      console.log(chalk.cyan('Export details:'));
      console.log(`  • Format: ${validatedOptions.format}`);
      console.log(`  • Output: ${validatedOptions.output}`);
      console.log(`  • Minified: ${validatedOptions.minify || false}`);
      console.log(`  • Responsive: ${validatedOptions.responsive || false}`);
      
    } catch (error) {
      spinner.fail('Failed to export design');
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  } catch (error) {
    console.error(chalk.red('❌ Invalid options:'), error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}

async function readDesignData(inputPath: string): Promise<any> {
  const stat = await fs.stat(inputPath);
  
  if (stat.isDirectory()) {
    // Read directory as a project
    return await readProjectDirectory(inputPath);
  } else {
    // Read single file
    const ext = path.extname(inputPath).toLowerCase();
    const content = await fs.readFile(inputPath, 'utf-8');
    
    return {
      type: ext === '.json' ? 'json' : 'html',
      content,
      filePath: inputPath,
    };
  }
}

async function readProjectDirectory(dirPath: string): Promise<any> {
  const files = await fs.readdir(dirPath);
  const projectData: any = {
    type: 'project',
    files: {},
    directory: dirPath,
  };

  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stat = await fs.stat(filePath);
    
    if (stat.isFile()) {
      const ext = path.extname(file).toLowerCase();
      const content = await fs.readFile(filePath, 'utf-8');
      
      projectData.files[file] = {
        content,
        extension: ext,
        path: filePath,
      };
    }
  }

  return projectData;
}

async function convertDesign(designData: any, options: z.infer<typeof ExportOptionsSchema>): Promise<any> {
  switch (options.format) {
    case 'html':
      return await convertToHTML(designData, options);
    case 'react':
      return await convertToReact(designData, options);
    case 'vue':
      return await convertToVue(designData, options);
    case 'css':
      return await convertToCSS(designData, options);
    case 'figma':
      return await convertToFigma(designData, options);
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
}

async function convertToHTML(designData: any, options: z.infer<typeof ExportOptionsSchema>): Promise<any> {
  let html = '';
  
  if (designData.type === 'html') {
    html = designData.content;
  } else if (designData.type === 'project') {
    // Combine project files into single HTML
    const indexFile = designData.files['index.html'] || designData.files['App.jsx'] || designData.files['App.vue'];
    if (indexFile) {
      html = indexFile.content;
    }
  }

  // Apply minification if requested
  if (options.minify) {
    html = minifyHTML(html);
  }

  // Add responsive meta tag if requested
  if (options.responsive && !html.includes('viewport')) {
    html = html.replace('<head>', '<head>\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">');
  }

  return {
    format: 'html',
    content: html,
    filename: 'index.html',
    mimeType: 'text/html',
  };
}

async function convertToReact(designData: any, options: z.infer<typeof ExportOptionsSchema>): Promise<any> {
  let jsx = '';
  
  if (designData.type === 'html') {
    jsx = await htmlToJSX(designData.content);
  } else if (designData.type === 'project') {
    // Convert project files to React components
    jsx = await convertProjectToReact(designData);
  }

  // Apply minification if requested
  if (options.minify) {
    jsx = minifyJSX(jsx);
  }

  return {
    format: 'react',
    content: jsx,
    filename: 'App.jsx',
    mimeType: 'text/jsx',
  };
}

async function convertToVue(designData: any, options: z.infer<typeof ExportOptionsSchema>): Promise<any> {
  let vue = '';
  
  if (designData.type === 'html') {
    vue = await htmlToVue(designData.content);
  } else if (designData.type === 'project') {
    vue = await convertProjectToVue(designData);
  }

  // Apply minification if requested
  if (options.minify) {
    vue = minifyVue(vue);
  }

  return {
    format: 'vue',
    content: vue,
    filename: 'App.vue',
    mimeType: 'text/vue',
  };
}

async function convertToCSS(designData: any, options: z.infer<typeof ExportOptionsSchema>): Promise<any> {
  let css = '';
  
  if (designData.type === 'html') {
    // Extract CSS from HTML
    const cssMatch = designData.content.match(/<style[^>]*>([\s\S]*?)<\/style>/);
    css = cssMatch ? cssMatch[1] : '';
  } else if (designData.type === 'project') {
    // Extract CSS from project files
    for (const [filename, fileData] of Object.entries(designData.files)) {
      if (filename.endsWith('.css')) {
        css += `/* ${filename} */\n${(fileData as any).content}\n\n`;
      }
    }
  }

  // Apply minification if requested
  if (options.minify) {
    css = minifyCSS(css);
  }

  return {
    format: 'css',
    content: css,
    filename: 'styles.css',
    mimeType: 'text/css',
  };
}

async function convertToFigma(designData: any, options: z.infer<typeof ExportOptionsSchema>): Promise<any> {
  // Convert to Figma JSON format
  const figmaData = {
    document: {
      id: '0:0',
      name: 'DesignOS Export',
      type: 'DOCUMENT',
      children: [
        {
          id: '0:1',
          name: 'Page 1',
          type: 'CANVAS',
          children: await htmlToFigmaNodes(designData),
        },
      ],
    },
    schemaVersion: 0,
    version: 'DesignOS-Export',
  };

  return {
    format: 'figma',
    content: JSON.stringify(figmaData, null, 2),
    filename: 'design.fig',
    mimeType: 'application/json',
  };
}

// Helper functions for conversion
async function htmlToJSX(html: string): Promise<string> {
  return html
    .replace(/class=/g, 'className=')
    .replace(/for=/g, 'htmlFor=')
    .replace(/<!--[\s\S]*?-->/g, '{/* */}')
    .replace(/<(\w+)([^>]*?)>/g, (match, tag, attrs) => {
      if (['div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
        return `<${tag}${attrs}>`;
      }
      return `<${tag}${attrs}>`;
    });
}

async function htmlToVue(html: string): Promise<string> {
  const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/);
  const scriptMatch = html.match(/<script[^>]*>([\s\S]*?)<\/script>/);
  const template = html.replace(/<style[^>]*>[\s\S]*?<\/style>/, '').replace(/<script[^>]*>[\s\S]*?<\/script>/, '');

  let vue = `<template>\n${template}\n</template>\n\n`;

  if (styleMatch) {
    vue += `<style scoped>\n${styleMatch[1]}\n</style>\n\n`;
  }

  if (scriptMatch) {
    vue += `<script>\nexport default {\n  name: 'DesignOSComponent'\n}\n</script>\n`;
  }

  return vue;
}

async function convertProjectToReact(projectData: any): Promise<string> {
  // Find the main component file
  const mainFile = projectData.files['index.html'] || projectData.files['App.jsx'] || Object.values(projectData.files)[0];
  return await htmlToJSX(mainFile.content);
}

async function convertProjectToVue(projectData: any): Promise<string> {
  const mainFile = projectData.files['index.html'] || projectData.files['App.vue'] || Object.values(projectData.files)[0];
  return await htmlToVue(mainFile.content);
}

async function htmlToFigmaNodes(designData: any): Promise<any[]> {
  // Simplified HTML to Figma nodes conversion
  return [
    {
      id: '1:1',
      name: 'Frame',
      type: 'FRAME',
      x: 0,
      y: 0,
      width: 1200,
      height: 800,
      fills: [{ type: 'SOLID', color: { r: 0.95, g: 0.95, b: 0.95, a: 1 } }],
      children: [],
    },
  ];
}

// Minification functions
function minifyHTML(html: string): string {
  return html
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/\s+>/g, '>')
    .replace(/<\s+/g, '<')
    .trim();
}

function minifyJSX(jsx: string): string {
  return jsx
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/\s+>/g, '>')
    .replace(/<\s+/g, '<')
    .trim();
}

function minifyVue(vue: string): string {
  return vue
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/\s+>/g, '>')
    .replace(/<\s+/g, '<')
    .trim();
}

function minifyCSS(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
    .replace(/\s+/g, ' ')
    .replace(/;\s*}/g, '}')
    .replace(/\s*{\s*/g, '{')
    .replace(/\s*;\s*/g, ';')
    .trim();
}

async function saveExportedData(exportedData: any, options: z.infer<typeof ExportOptionsSchema>) {
  await fs.ensureDir(options.output);
  const filePath = path.join(options.output, exportedData.filename);
  await fs.writeFile(filePath, exportedData.content);
}
