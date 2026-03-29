import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';
import os from 'os';
import inquirer from 'inquirer';

const CONFIG_DIR = path.join(os.homedir(), '.designos');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

interface Config {
  apiKey?: string;
  figmaToken?: string;
  githubToken?: string;
  vercelToken?: string;
  defaultStyle?: string;
  defaultFramework?: string;
  defaultMode?: string;
}

export async function configCommand(options: any) {
  try {
    // Ensure config directory exists
    await fs.ensureDir(CONFIG_DIR);
    
    // Load existing config
    let config: Config = {};
    if (await fs.pathExists(CONFIG_FILE)) {
      config = await fs.readJson(CONFIG_FILE);
    }

    // Handle specific option setting
    if (options.apiKey) {
      config.apiKey = options.apiKey;
      await saveConfig(config);
      console.log(chalk.green('✅ API key saved'));
      return;
    }

    if (options.figmaToken) {
      config.figmaToken = options.figmaToken;
      await saveConfig(config);
      console.log(chalk.green('✅ Figma token saved'));
      return;
    }

    if (options.githubToken) {
      config.githubToken = options.githubToken;
      await saveConfig(config);
      console.log(chalk.green('✅ GitHub token saved'));
      return;
    }

    if (options.vercelToken) {
      config.vercelToken = options.vercelToken;
      await saveConfig(config);
      console.log(chalk.green('✅ Vercel token saved'));
      return;
    }

    // List configuration
    if (options.list) {
      console.log(chalk.blue('🔧 DesignOS Configuration'));
      console.log();
      
      console.log(chalk.cyan('API Keys:'));
      console.log(`  Anthropic API: ${config.apiKey ? '✅ Set' : '❌ Not set'}`);
      console.log(`  Figma Token: ${config.figmaToken ? '✅ Set' : '❌ Not set'}`);
      console.log(`  GitHub Token: ${config.githubToken ? '✅ Set' : '❌ Not set'}`);
      console.log(`  Vercel Token: ${config.vercelToken ? '✅ Set' : '❌ Not set'}`);
      
      console.log();
      console.log(chalk.cyan('Defaults:'));
      console.log(`  Style: ${config.defaultStyle || 'modern'}`);
      console.log(`  Framework: ${config.defaultFramework || 'html'}`);
      console.log(`  Mode: ${config.defaultMode || 'landing-page'}`);
      
      console.log();
      console.log(chalk.gray(`Config file: ${CONFIG_FILE}`));
      return;
    }

    // Interactive configuration
    console.log(chalk.blue('🔧 DesignOS Configuration'));
    console.log(chalk.gray('Let\'s set up your configuration'));
    console.log();

    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'apiKey',
        message: 'Anthropic API Key:',
        default: config.apiKey,
        validate: (input) => input.length > 0 || 'API key is required',
      },
      {
        type: 'input',
        name: 'figmaToken',
        message: 'Figma Access Token (optional):',
        default: config.figmaToken,
      },
      {
        type: 'input',
        name: 'githubToken',
        message: 'GitHub Access Token (optional):',
        default: config.githubToken,
      },
      {
        type: 'input',
        name: 'vercelToken',
        message: 'Vercel Access Token (optional):',
        default: config.vercelToken,
      },
      {
        type: 'list',
        name: 'defaultStyle',
        message: 'Default design style:',
        choices: ['modern', 'minimal', 'bold', 'elegant', 'glassmorphism', 'dark-luxury'],
        default: config.defaultStyle || 'modern',
      },
      {
        type: 'list',
        name: 'defaultFramework',
        message: 'Default framework:',
        choices: ['html', 'react', 'vue', 'angular', 'svelte'],
        default: config.defaultFramework || 'html',
      },
      {
        type: 'list',
        name: 'defaultMode',
        message: 'Default design mode:',
        choices: ['landing-page', 'dashboard', 'portfolio', 'mobile-app', 'component'],
        default: config.defaultMode || 'landing-page',
      },
    ]);

    await saveConfig(answers);
    console.log(chalk.green('✅ Configuration saved successfully!'));
  } catch (error) {
    console.error(chalk.red('❌ Configuration error:'), error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}

async function saveConfig(config: Config) {
  await fs.writeJson(CONFIG_FILE, config, { spaces: 2 });
}

export async function loadConfig(): Promise<Config> {
  try {
    if (await fs.pathExists(CONFIG_FILE)) {
      return await fs.readJson(CONFIG_FILE);
    }
  } catch (error) {
    // Config file doesn't exist or is invalid
  }
  return {};
}
