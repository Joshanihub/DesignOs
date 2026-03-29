#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import dotenv from 'dotenv';
import { generateCommand } from './commands/generate.js';
import { exportCommand } from './commands/export.js';
import { configCommand } from './commands/config.js';
import { initCommand } from './commands/init.js';

// Load environment variables
dotenv.config();

const program = new Command();

program
  .name('designos')
  .description('DesignOS CLI - Generate and export designs from command line')
  .version('0.1.0')
  .option('-v, --verbose', 'verbose output');

program
  .command('generate')
  .description('Generate a design from a prompt')
  .argument('<prompt>', 'design prompt describing what to create')
  .option('-s, --style <style>', 'design style (modern, minimal, bold, elegant, glassmorphism, dark-luxury)', 'modern')
  .option('-f, --framework <framework>', 'target framework (html, react, vue, angular, svelte)', 'html')
  .option('-m, --mode <mode>', 'design mode (landing-page, dashboard, portfolio, mobile-app, component)', 'landing-page')
  .option('-o, --output <output>', 'output directory', './output')
  .option('--format <format>', 'output format (single-file, component-folder, full-project)', 'single-file')
  .action(generateCommand);

program
  .command('export')
  .description('Export an existing design to different formats')
  .argument('<input>', 'input file or directory')
  .option('-f, --format <format>', 'export format (html, react, vue, css, figma)', 'html')
  .option('-o, --output <output>', 'output directory', './export')
  .option('--minify', 'minify output code')
  .option('--responsive', 'add responsive design')
  .action(exportCommand);

program
  .command('config')
  .description('Configure DesignOS CLI settings')
  .option('--api-key <key>', 'set Anthropic API key')
  .option('--figma-token <token>', 'set Figma access token')
  .option('--github-token <token>', 'set GitHub access token')
  .option('--vercel-token <token>', 'set Vercel access token')
  .option('--list', 'list current configuration')
  .action(configCommand);

program
  .command('init')
  .description('Initialize a new DesignOS project')
  .argument('[project-name]', 'project name', 'designos-project')
  .option('-t, --template <template>', 'project template (landing, dashboard, portfolio)', 'landing')
  .option('--no-git', 'skip git initialization')
  .option('--no-install', 'skip dependency installation')
  .action(initCommand);

// Global error handler
program.configureOutput({
  writeErr: (str) => process.stderr.write(chalk.red(str)),
  writeOut: (str) => process.stdout.write(str),
});

// Parse command line arguments
program.parse();

// Handle unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error(chalk.red('Unhandled Rejection at:'), promise, 'reason:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error(chalk.red('Uncaught Exception:'), error);
  process.exit(1);
});
