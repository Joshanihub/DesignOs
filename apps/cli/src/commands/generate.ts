import { Anthropic } from '@anthropic-ai/sdk';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
import path from 'path';
import { z } from 'zod';

const GenerateOptionsSchema = z.object({
  style: z.enum(['modern', 'minimal', 'bold', 'elegant', 'glassmorphism', 'dark-luxury']),
  framework: z.enum(['html', 'react', 'vue', 'angular', 'svelte']),
  mode: z.enum(['landing-page', 'dashboard', 'portfolio', 'mobile-app', 'component']),
  output: z.string(),
  format: z.enum(['single-file', 'component-folder', 'full-project']),
});

export async function generateCommand(prompt: string, options: any) {
  try {
    const validatedOptions = GenerateOptionsSchema.parse(options);
    
    console.log(chalk.blue('🎨 DesignOS CLI'));
    console.log(chalk.gray(`Generating design: "${prompt}"`));
    console.log();

    // Check API key
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.error(chalk.red('❌ ANTHROPIC_API_KEY not found. Please run: designos config --api-key YOUR_KEY'));
      process.exit(1);
    }

    // Initialize Anthropic client
    const anthropic = new Anthropic({ apiKey });

    // Start generation
    const spinner = ora('Generating design with AI...').start();

    try {
      const systemPrompt = `You are a world-class UI/UX designer and frontend developer. Generate high-quality, modern design code based on the user's prompt.

Requirements:
- Use ${validatedOptions.style} design style
- Generate ${validatedOptions.framework} code
- Create a ${validatedOptions.mode} design
- Include semantic HTML5 structure
- Use modern CSS with proper accessibility
- Add responsive design with mobile-first approach
- Include hover states and micro-interactions
- Use the DesignOS dark theme with gold accents
- Ensure WCAG AA accessibility compliance
- Add proper ARIA labels and semantic markup

Return ONLY the complete HTML code with embedded styles and scripts. No explanations, no markdown, just the code.`;

      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: `Generate a ${validatedOptions.style} ${validatedOptions.mode} design: ${prompt}`,
          },
        ],
      });

      const response = message.content[0];
      if (response.type === 'text') {
        spinner.succeed('Design generated successfully!');
        
        // Create output directory
        await fs.ensureDir(validatedOptions.output);
        
        // Save based on format
        await saveDesign(response.text, validatedOptions);
        
        console.log(chalk.green(`✅ Design saved to ${validatedOptions.output}`));
        console.log();
        console.log(chalk.cyan('Next steps:'));
        console.log(`  • Open ${path.join(validatedOptions.output, getIndexFile(validatedOptions))} in your browser`);
        console.log(`  • Run 'designos export ${validatedOptions.output}' to convert to other formats`);
      }
    } catch (error) {
      spinner.fail('Failed to generate design');
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  } catch (error) {
    console.error(chalk.red('❌ Invalid options:'), error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}

async function saveDesign(code: string, options: z.infer<typeof GenerateOptionsSchema>) {
  switch (options.format) {
    case 'single-file':
      await saveSingleFile(code, options);
      break;
    case 'component-folder':
      await saveComponentFolder(code, options);
      break;
    case 'full-project':
      await saveFullProject(code, options);
      break;
  }
}

async function saveSingleFile(code: string, options: z.infer<typeof GenerateOptionsSchema>) {
  const filename = getIndexFile(options);
  const filepath = path.join(options.output, filename);
  await fs.writeFile(filepath, code);
}

async function saveComponentFolder(code: string, options: z.infer<typeof GenerateOptionsSchema>) {
  const componentDir = path.join(options.output, 'component');
  await fs.ensureDir(componentDir);
  
  // Extract and save HTML
  const htmlMatch = code.match(/<html[^>]*>[\s\S]*?<\/html>/);
  if (htmlMatch) {
    await fs.writeFile(path.join(componentDir, 'index.html'), htmlMatch[0]);
  }
  
  // Extract and save CSS
  const cssMatch = code.match(/<style[^>]*>([\s\S]*?)<\/style>/);
  if (cssMatch) {
    await fs.writeFile(path.join(componentDir, 'styles.css'), cssMatch[1]);
  }
  
  // Extract and save JavaScript
  const jsMatch = code.match(/<script[^>]*>([\s\S]*?)<\/script>/);
  if (jsMatch) {
    await fs.writeFile(path.join(componentDir, 'script.js'), jsMatch[1]);
  }
  
  // Create README
  const readme = generateReadme(options);
  await fs.writeFile(path.join(componentDir, 'README.md'), readme);
}

async function saveFullProject(code: string, options: z.infer<typeof GenerateOptionsSchema>) {
  // Save main HTML file
  await fs.writeFile(path.join(options.output, 'index.html'), code);
  
  // Create package.json
  const packageJson = generatePackageJson(options);
  await fs.writeFile(path.join(options.output, 'package.json'), JSON.stringify(packageJson, null, 2));
  
  // Create .gitignore
  const gitignore = 'node_modules/\n.env\ndist/\nbuild/\n.DS_Store';
  await fs.writeFile(path.join(options.output, '.gitignore'), gitignore);
  
  // Create README
  const readme = generateReadme(options);
  await fs.writeFile(path.join(options.output, 'README.md'), readme);
}

function getIndexFile(options: z.infer<typeof GenerateOptionsSchema>): string {
  const extensions: Record<string, string> = {
    html: 'index.html',
    react: 'App.jsx',
    vue: 'App.vue',
    angular: 'app.component.html',
    svelte: 'App.svelte',
  };
  
  return extensions[options.framework] || 'index.html';
}

function generatePackageJson(options: z.infer<typeof GenerateOptionsSchema>) {
  return {
    name: `designos-${options.mode}`,
    version: '1.0.0',
    description: `Generated ${options.mode} design using DesignOS`,
    main: getIndexFile(options),
    scripts: {
      start: 'python -m http.server 8000',
      dev: 'python -m http.server 8000',
    },
    keywords: ['designos', 'ai-generated', 'web-design', options.mode, options.style],
    author: 'DesignOS',
    license: 'MIT',
  };
}

function generateReadme(options: z.infer<typeof GenerateOptionsSchema>) {
  return `# ${options.mode.charAt(0).toUpperCase() + options.mode.slice(1)} Design

Generated by DesignOS AI-powered design platform.

## Details

- **Style**: ${options.style}
- **Framework**: ${options.framework}
- **Mode**: ${options.mode}

## Getting Started

1. Open \`index.html\` in your browser to view the design
2. Customize the styles in \`styles.css\`
3. Add functionality in \`script.js\`

## Customization

- Modify CSS variables to change colors and spacing
- Update HTML structure to add new sections
- Add JavaScript for interactive features

## Generated with ❤️ by [DesignOS](https://designos.com)
`;
}
