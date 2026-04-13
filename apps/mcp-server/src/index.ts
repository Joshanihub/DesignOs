#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import dotenv from 'dotenv';

import { DesignGenerator } from './tools/design-generator.js';
import { FigmaIntegration } from './tools/figma.js';
import { GitHubIntegration } from './tools/github.js';
import { VercelIntegration } from './tools/vercel.js';
import { MediaAPI } from './tools/media.js';
import { FontsAPI } from './tools/fonts.js';
import { NotionIntegration } from './tools/notion.js';
import { LinearIntegration } from './tools/linear.js';

dotenv.config();

// DesignOS MCP Server
class DesignOSServer {
  private server: Server;
  private designGenerator: DesignGenerator;
  private figma: FigmaIntegration;
  private github: GitHubIntegration;
  private vercel: VercelIntegration;
  private media: MediaAPI;
  private fonts: FontsAPI;
  private notion: NotionIntegration;
  private linear: LinearIntegration;

  constructor() {
    this.server = new Server(
      {
        name: 'designos-mcp-server',
        version: '0.1.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.designGenerator = new DesignGenerator();
    this.figma = new FigmaIntegration();
    this.github = new GitHubIntegration();
    this.vercel = new VercelIntegration();
    this.media = new MediaAPI();
    this.fonts = new FontsAPI();
    this.notion = new NotionIntegration();
    this.linear = new LinearIntegration();

    this.setupToolHandlers();
  }

  private setupToolHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'generate_design',
            description: 'Generate a design from a prompt using AI',
            inputSchema: {
              type: 'object',
              properties: {
                prompt: {
                  type: 'string',
                  description: 'Design prompt describing what to create',
                },
                style: {
                  type: 'string',
                  description: 'Design style (modern, minimal, bold, elegant, etc.)',
                  enum: ['modern', 'minimal', 'bold', 'elegant', 'glassmorphism', 'dark-luxury'],
                },
                framework: {
                  type: 'string',
                  description: 'Target framework for the design',
                  enum: ['html', 'react', 'vue', 'angular', 'svelte'],
                },
                mode: {
                  type: 'string',
                  description: 'Design mode/type',
                  enum: ['landing-page', 'dashboard', 'portfolio', 'mobile-app', 'component'],
                },
              },
              required: ['prompt'],
            },
          },
          {
            name: 'shuffle_design',
            description: 'Shuffle and regenerate an existing design with variations',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to shuffle',
                },
                aspect: {
                  type: 'string',
                  description: 'What aspect to shuffle',
                  enum: ['colors', 'layout', 'typography', 'components', 'all'],
                },
              },
              required: ['designId'],
            },
          },
          {
            name: 'export_design',
            description: 'Export a design to different formats',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to export',
                },
                format: {
                  type: 'string',
                  description: 'Export format',
                  enum: ['html', 'react', 'vue', 'css', 'figma'],
                },
                options: {
                  type: 'object',
                  description: 'Export options specific to format',
                  properties: {
                    includeStyles: { type: 'boolean' },
                    minify: { type: 'boolean' },
                    responsive: { type: 'boolean' },
                  },
                },
              },
              required: ['designId', 'format'],
            },
          },
          {
            name: 'get_components',
            description: 'Get available design components and templates',
            inputSchema: {
              type: 'object',
              properties: {
                category: {
                  type: 'string',
                  description: 'Component category',
                  enum: ['headers', 'heroes', 'features', 'testimonials', 'pricing', 'footers', 'all'],
                },
                style: {
                  type: 'string',
                  description: 'Filter by style',
                  enum: ['modern', 'minimal', 'bold', 'elegant', 'all'],
                },
              },
            },
          },
          {
            name: 'analyze_design',
            description: 'Analyze a design for accessibility, performance, and best practices',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to analyze',
                },
                checks: {
                  type: 'array',
                  description: 'Specific checks to perform',
                  items: {
                    type: 'string',
                    enum: ['accessibility', 'performance', 'seo', 'best-practices', 'security'],
                  },
                },
              },
              required: ['designId'],
            },
          },
          {
            name: 'apply_brand_kit',
            description: 'Apply a brand kit to a design',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to modify',
                },
                brandKit: {
                  type: 'object',
                  description: 'Brand kit configuration',
                  properties: {
                    colors: {
                      type: 'object',
                      properties: {
                        primary: { type: 'string' },
                        secondary: { type: 'string' },
                        accent: { type: 'string' },
                        background: { type: 'string' },
                        text: { type: 'string' },
                      },
                    },
                    fonts: {
                      type: 'object',
                      properties: {
                        heading: { type: 'string' },
                        body: { type: 'string' },
                        mono: { type: 'string' },
                      },
                    },
                    spacing: {
                      type: 'object',
                      properties: {
                        unit: { type: 'string' },
                        scale: { type: 'array', items: { type: 'number' } },
                      },
                    },
                    borderRadius: { type: 'string' },
                    shadows: { type: 'boolean' },
                  },
                },
              },
              required: ['designId', 'brandKit'],
            },
          },
          {
            name: 'import_figma',
            description: 'Import a Figma design into DesignOS',
            inputSchema: {
              type: 'object',
              properties: {
                figmaUrl: {
                  type: 'string',
                  description: 'Figma file URL or ID',
                },
                accessToken: {
                  type: 'string',
                  description: 'Figma access token (optional if set in env)',
                },
                options: {
                  type: 'object',
                  description: 'Import options',
                  properties: {
                    includeComponents: { type: 'boolean', default: true },
                    includeStyles: { type: 'boolean', default: true },
                    preserveLayers: { type: 'boolean', default: true },
                    extractImages: { type: 'boolean', default: false },
                    includeVariants: { type: 'boolean', default: false },
                    generateResponsive: { type: 'boolean', default: false },
                  },
                },
              },
              required: ['figmaUrl'],
            },
          },
          {
            name: 'export_to_figma',
            description: 'Export a DesignOS design to Figma',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to export',
                },
                figmaTeamId: {
                  type: 'string',
                  description: 'Figma team ID to create file in',
                },
                fileName: {
                  type: 'string',
                  description: 'Name for the Figma file',
                },
                options: {
                  type: 'object',
                  description: 'Export options',
                  properties: {
                    createComponents: { type: 'boolean', default: true },
                    preserveStyles: { type: 'boolean', default: true },
                    includeAssets: { type: 'boolean', default: true },
                    organizeInFrames: { type: 'boolean', default: true },
                  },
                },
              },
              required: ['designId', 'figmaTeamId', 'fileName'],
            },
          },
          {
            name: 'get_figma_file',
            description: 'Get Figma file data and metadata',
            inputSchema: {
              type: 'object',
              properties: {
                fileId: {
                  type: 'string',
                  description: 'Figma file ID',
                },
                accessToken: {
                  type: 'string',
                  description: 'Figma access token (optional if set in env)',
                },
              },
              required: ['fileId'],
            },
          },
          {
            name: 'get_figma_components',
            description: 'Get components from a Figma file',
            inputSchema: {
              type: 'object',
              properties: {
                fileId: {
                  type: 'string',
                  description: 'Figma file ID',
                },
                accessToken: {
                  type: 'string',
                  description: 'Figma access token (optional if set in env)',
                },
                includeVariants: {
                  type: 'boolean',
                  description: 'Include component variants',
                  default: false,
                },
              },
              required: ['fileId'],
            },
          },
          {
            name: 'get_figma_styles',
            description: 'Get styles from a Figma file',
            inputSchema: {
              type: 'object',
              properties: {
                fileId: {
                  type: 'string',
                  description: 'Figma file ID',
                },
                accessToken: {
                  type: 'string',
                  description: 'Figma access token (optional if set in env)',
                },
                styleTypes: {
                  type: 'array',
                  description: 'Filter by style types',
                  items: {
                    type: 'string',
                    enum: ['FILL', 'TEXT', 'EFFECT', 'GRID'],
                  },
                },
              },
              required: ['fileId'],
            },
          },
          {
            name: 'push_to_github',
            description: 'Push generated code to GitHub as a PR',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to push',
                },
                repository: {
                  type: 'string',
                  description: 'GitHub repository (owner/repo)',
                },
                branch: {
                  type: 'string',
                  description: 'Branch name for the PR',
                },
                fileStructure: {
                  type: 'string',
                  description: 'How to organize files',
                  enum: ['single-file', 'component-folder', 'full-project'],
                },
                prTitle: {
                  type: 'string',
                  description: 'Pull request title',
                },
                prDescription: {
                  type: 'string',
                  description: 'Pull request description',
                },
              },
              required: ['designId', 'repository'],
            },
          },
          {
            name: 'deploy_to_vercel',
            description: 'Deploy a design to Vercel',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to deploy',
                },
                projectName: {
                  type: 'string',
                  description: 'Vercel project name',
                },
                domain: {
                  type: 'string',
                  description: 'Custom domain (optional)',
                },
                environment: {
                  type: 'string',
                  description: 'Deployment environment',
                  enum: ['production', 'preview', 'development'],
                },
                framework: {
                  type: 'string',
                  description: 'Framework for deployment',
                  enum: ['nextjs', 'react', 'vue', 'angular', 'svelte', 'nuxt', 'gatsby', 'other'],
                },
                buildCommand: {
                  type: 'string',
                  description: 'Build command (optional)',
                },
                installCommand: {
                  type: 'string',
                  description: 'Install command (optional)',
                },
                outputDirectory: {
                  type: 'string',
                  description: 'Output directory (optional)',
                },
                nodeVersion: {
                  type: 'string',
                  description: 'Node.js version (optional)',
                },
                envVars: {
                  type: 'object',
                  description: 'Environment variables (optional)',
                  additionalProperties: {
                    type: 'string',
                  },
                },
              },
              required: ['designId', 'projectName'],
            },
          },
          {
            name: 'create_vercel_project',
            description: 'Create a new Vercel project',
            inputSchema: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  description: 'Project name',
                },
                framework: {
                  type: 'string',
                  description: 'Framework',
                  enum: ['nextjs', 'react', 'vue', 'angular', 'svelte', 'nuxt', 'gatsby', 'other'],
                },
                buildCommand: {
                  type: 'string',
                  description: 'Build command (optional)',
                },
                devCommand: {
                  type: 'string',
                  description: 'Dev command (optional)',
                },
                installCommand: {
                  type: 'string',
                  description: 'Install command (optional)',
                },
                outputDirectory: {
                  type: 'string',
                  description: 'Output directory (optional)',
                },
                rootDirectory: {
                  type: 'string',
                  description: 'Root directory (optional)',
                },
                nodeVersion: {
                  type: 'string',
                  description: 'Node.js version (optional)',
                },
                envVars: {
                  type: 'object',
                  description: 'Environment variables (optional)',
                  additionalProperties: {
                    type: 'string',
                  },
                },
                teamId: {
                  type: 'string',
                  description: 'Team ID (optional)',
                },
              },
              required: ['name'],
            },
          },
          {
            name: 'get_vercel_project',
            description: 'Get Vercel project information',
            inputSchema: {
              type: 'object',
              properties: {
                projectName: {
                  type: 'string',
                  description: 'Project name',
                },
                teamId: {
                  type: 'string',
                  description: 'Team ID (optional)',
                },
              },
              required: ['projectName'],
            },
          },
          {
            name: 'delete_vercel_project',
            description: 'Delete a Vercel project',
            inputSchema: {
              type: 'object',
              properties: {
                projectName: {
                  type: 'string',
                  description: 'Project name',
                },
                teamId: {
                  type: 'string',
                  description: 'Team ID (optional)',
                },
              },
              required: ['projectName'],
            },
          },
          {
            name: 'get_vercel_deployment',
            description: 'Get Vercel deployment information',
            inputSchema: {
              type: 'object',
              properties: {
                deploymentId: {
                  type: 'string',
                  description: 'Deployment ID',
                },
                teamId: {
                  type: 'string',
                  description: 'Team ID (optional)',
                },
              },
              required: ['deploymentId'],
            },
          },
          {
            name: 'list_vercel_deployments',
            description: 'List Vercel deployments for a project',
            inputSchema: {
              type: 'object',
              properties: {
                projectName: {
                  type: 'string',
                  description: 'Project name',
                },
                limit: {
                  type: 'number',
                  description: 'Number of deployments to return (optional)',
                },
                target: {
                  type: 'string',
                  description: 'Deployment target',
                  enum: ['production', 'preview'],
                },
                teamId: {
                  type: 'string',
                  description: 'Team ID (optional)',
                },
              },
              required: ['projectName'],
            },
          },
          {
            name: 'redeploy_vercel',
            description: 'Redeploy a previous Vercel deployment',
            inputSchema: {
              type: 'object',
              properties: {
                deploymentId: {
                  type: 'string',
                  description: 'Deployment ID to redeploy',
                },
                teamId: {
                  type: 'string',
                  description: 'Team ID (optional)',
                },
              },
              required: ['deploymentId'],
            },
          },
          {
            name: 'set_vercel_domain',
            description: 'Set custom domain for Vercel project',
            inputSchema: {
              type: 'object',
              properties: {
                projectName: {
                  type: 'string',
                  description: 'Project name',
                },
                domain: {
                  type: 'string',
                  description: 'Custom domain',
                },
                teamId: {
                  type: 'string',
                  description: 'Team ID (optional)',
                },
              },
              required: ['projectName', 'domain'],
            },
          },
          {
            name: 'create_vercel_webhook',
            description: 'Create webhook for Vercel project',
            inputSchema: {
              type: 'object',
              properties: {
                projectName: {
                  type: 'string',
                  description: 'Project name',
                },
                url: {
                  type: 'string',
                  description: 'Webhook URL',
                },
                events: {
                  type: 'array',
                  description: 'Webhook events (optional)',
                  items: {
                    type: 'string',
                  },
                },
                secret: {
                  type: 'string',
                  description: 'Webhook secret (optional)',
                },
                teamId: {
                  type: 'string',
                  description: 'Team ID (optional)',
                },
              },
              required: ['projectName', 'url'],
            },
          },
          {
            name: 'fill_images',
            description: 'Fill image placeholders with contextually relevant stock photos',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to process',
                },
                style: {
                  type: 'string',
                  description: 'Image style preference',
                  enum: ['dark', 'light', 'minimal', 'editorial', 'vibrant'],
                },
                source: {
                  type: 'string',
                  description: 'Image source',
                  enum: ['unsplash', 'pexels', 'auto'],
                },
                maxImages: {
                  type: 'number',
                  description: 'Maximum number of images to fill',
                },
                orientation: {
                  type: 'string',
                  description: 'Image orientation',
                  enum: ['landscape', 'portrait', 'squarish', 'auto'],
                },
                category: {
                  type: 'string',
                  description: 'Image category for better context',
                },
              },
              required: ['designId'],
            },
          },
          {
            name: 'search_images',
            description: 'Search for images on Unsplash and Pexels',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: 'Search query',
                },
                source: {
                  type: 'string',
                  description: 'Image source',
                  enum: ['unsplash', 'pexels', 'all'],
                },
                perPage: {
                  type: 'number',
                  description: 'Number of results per page',
                },
                page: {
                  type: 'number',
                  description: 'Page number',
                },
                orientation: {
                  type: 'string',
                  description: 'Image orientation',
                  enum: ['landscape', 'portrait', 'squarish'],
                },
                category: {
                  type: 'string',
                  description: 'Image category',
                },
                color: {
                  type: 'string',
                  description: 'Image color (Unsplash only)',
                },
              },
              required: ['query'],
            },
          },
          {
            name: 'get_collections',
            description: 'Get curated image collections',
            inputSchema: {
              type: 'object',
              properties: {
                source: {
                  type: 'string',
                  description: 'Image source',
                  enum: ['unsplash', 'pexels', 'all'],
                },
                perPage: {
                  type: 'number',
                  description: 'Number of collections per page',
                },
                page: {
                  type: 'number',
                  description: 'Page number',
                },
              },
            },
          },
          {
            name: 'get_collection_images',
            description: 'Get images from a specific collection',
            inputSchema: {
              type: 'object',
              properties: {
                collectionId: {
                  type: 'string',
                  description: 'Collection ID',
                },
                source: {
                  type: 'string',
                  description: 'Image source',
                  enum: ['unsplash', 'pexels'],
                },
                perPage: {
                  type: 'number',
                  description: 'Number of images per page',
                },
                page: {
                  type: 'number',
                  description: 'Page number',
                },
              },
              required: ['collectionId'],
            },
          },
          {
            name: 'download_image',
            description: 'Generate download URL for an image',
            inputSchema: {
              type: 'object',
              properties: {
                imageUrl: {
                  type: 'string',
                  description: 'Image URL',
                },
                source: {
                  type: 'string',
                  description: 'Image source',
                  enum: ['unsplash', 'pexels'],
                },
                imageId: {
                  type: 'string',
                  description: 'Image ID (for Unsplash)',
                },
              },
              required: ['imageUrl', 'source'],
            },
          },
          {
            name: 'get_image_info',
            description: 'Get detailed information about an image',
            inputSchema: {
              type: 'object',
              properties: {
                imageId: {
                  type: 'string',
                  description: 'Image ID',
                },
                source: {
                  type: 'string',
                  description: 'Image source',
                  enum: ['unsplash', 'pexels'],
                },
              },
              required: ['imageId', 'source'],
            },
          },
          {
            name: 'browse_fonts',
            description: 'Browse and preview Google Fonts with advanced filtering',
            inputSchema: {
              type: 'object',
              properties: {
                category: {
                  type: 'string',
                  description: 'Font category',
                  enum: ['serif', 'sans-serif', 'display', 'handwriting', 'monospace'],
                },
                search: {
                  type: 'string',
                  description: 'Search term for fonts',
                },
                limit: {
                  type: 'number',
                  description: 'Number of results to return',
                },
                sort: {
                  type: 'string',
                  description: 'Sort order',
                  enum: ['popularity', 'alpha', 'style', 'trending'],
                },
                subsets: {
                  type: 'array',
                  description: 'Language subsets to include',
                  items: {
                    type: 'string',
                  },
                },
                variable: {
                  type: 'boolean',
                  description: 'Filter for variable fonts only',
                },
              },
            },
          },
          {
            name: 'get_font_details',
            description: 'Get detailed information about a specific font',
            inputSchema: {
              type: 'object',
              properties: {
                fontFamily: {
                  type: 'string',
                  description: 'Font family name',
                },
                includeVariants: {
                  type: 'boolean',
                  description: 'Include font variants',
                },
                includeSubsets: {
                  type: 'boolean',
                  description: 'Include language subsets',
                },
                includeFiles: {
                  type: 'boolean',
                  description: 'Include font file URLs',
                },
              },
              required: ['fontFamily'],
            },
          },
          {
            name: 'get_variable_fonts',
            description: 'Get variable fonts with specific axes support',
            inputSchema: {
              type: 'object',
              properties: {
                category: {
                  type: 'string',
                  description: 'Font category',
                  enum: ['serif', 'sans-serif', 'display', 'handwriting', 'monospace'],
                },
                axes: {
                  type: 'array',
                  description: 'Variable font axes to filter for',
                  items: {
                    type: 'string',
                  },
                },
                limit: {
                  type: 'number',
                  description: 'Number of results to return',
                },
              },
            },
          },
          {
            name: 'generate_font_css',
            description: 'Generate optimized CSS for font imports',
            inputSchema: {
              type: 'object',
              properties: {
                fonts: {
                  type: 'array',
                  description: 'Array of fonts to generate CSS for',
                  items: {
                    type: 'object',
                    properties: {
                      family: {
                        type: 'string',
                        description: 'Font family name',
                      },
                      variants: {
                        type: 'array',
                        description: 'Font variants to include',
                        items: {
                          type: 'string',
                        },
                      },
                      subsets: {
                        type: 'array',
                        description: 'Language subsets',
                        items: {
                          type: 'string',
                        },
                      },
                      display: {
                        type: 'string',
                        description: 'Font display strategy',
                        enum: ['auto', 'block', 'swap', 'fallback', 'optional'],
                      },
                    },
                    required: ['family'],
                  },
                },
                format: {
                  type: 'string',
                  description: 'CSS format',
                  enum: ['import', 'link', 'variables'],
                },
                includeCSS: {
                  type: 'boolean',
                  description: 'Include CSS variables and typography styles',
                },
              },
              required: ['fonts'],
            },
          },
          {
            name: 'preview_font',
            description: 'Generate a font preview with custom text and styling',
            inputSchema: {
              type: 'object',
              properties: {
                fontFamily: {
                  type: 'string',
                  description: 'Font family name',
                },
                text: {
                  type: 'string',
                  description: 'Preview text',
                },
                size: {
                  type: 'number',
                  description: 'Font size in pixels',
                },
                weight: {
                  type: 'number',
                  description: 'Font weight',
                },
                style: {
                  type: 'string',
                  description: 'Font style',
                  enum: ['normal', 'italic'],
                },
              },
              required: ['fontFamily'],
            },
          },
          {
            name: 'suggest_font_pairings',
            description: 'Get AI-suggested font pairings for a design',
            inputSchema: {
              type: 'object',
              properties: {
                designId: {
                  type: 'string',
                  description: 'ID of the design to analyze',
                },
                style: {
                  type: 'string',
                  description: 'Design style for pairing suggestions',
                  enum: ['modern', 'classic', 'playful', 'elegant', 'minimal'],
                },
              },
              required: ['designId'],
            },
          },
          {
            name: 'get_notion_pages',
            description: 'Get pages from a Notion database',
            inputSchema: {
              type: 'object',
              properties: {
                databaseId: {
                  type: 'string',
                  description: 'Notion database ID',
                },
                pageSize: {
                  type: 'number',
                  description: 'Number of pages to return',
                },
              },
              required: ['databaseId'],
            },
          },
          {
            name: 'create_notion_page',
            description: 'Create a new page in Notion',
            inputSchema: {
              type: 'object',
              properties: {
                databaseId: {
                  type: 'string',
                  description: 'Notion database ID',
                },
                properties: {
                  type: 'object',
                  description: 'Page properties',
                },
                children: {
                  type: 'array',
                  description: 'Page content blocks',
                },
              },
              required: ['databaseId', 'properties'],
            },
          },
          {
            name: 'update_notion_page',
            description: 'Update an existing Notion page',
            inputSchema: {
              type: 'object',
              properties: {
                pageId: {
                  type: 'string',
                  description: 'Notion page ID',
                },
                properties: {
                  type: 'object',
                  description: 'Page properties to update',
                },
              },
              required: ['pageId', 'properties'],
            },
          },
          {
            name: 'get_linear_issues',
            description: 'Get issues from Linear',
            inputSchema: {
              type: 'object',
              properties: {
                teamId: {
                  type: 'string',
                  description: 'Linear team ID',
                },
                first: {
                  type: 'number',
                  description: 'Number of issues to return',
                },
                filter: {
                  type: 'object',
                  description: 'Filter criteria',
                },
              },
              required: ['teamId'],
            },
          },
          {
            name: 'create_linear_issue',
            description: 'Create a new issue in Linear',
            inputSchema: {
              type: 'object',
              properties: {
                teamId: {
                  type: 'string',
                  description: 'Linear team ID',
                },
                title: {
                  type: 'string',
                  description: 'Issue title',
                },
                description: {
                  type: 'string',
                  description: 'Issue description',
                },
                priority: {
                  type: 'number',
                  description: 'Issue priority (0-4)',
                },
                assigneeId: {
                  type: 'string',
                  description: 'Assignee user ID',
                },
              },
              required: ['teamId', 'title'],
            },
          },
          {
            name: 'update_linear_issue',
            description: 'Update an existing Linear issue',
            inputSchema: {
              type: 'object',
              properties: {
                issueId: {
                  type: 'string',
                  description: 'Linear issue ID',
                },
                title: {
                  type: 'string',
                  description: 'Issue title',
                },
                description: {
                  type: 'string',
                  description: 'Issue description',
                },
                stateId: {
                  type: 'string',
                  description: 'Issue state ID',
                },
                priority: {
                  type: 'number',
                  description: 'Issue priority (0-4)',
                },
              },
              required: ['issueId'],
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'generate_design':
            return await this.designGenerator.generate(args);
          case 'shuffle_design':
            return await this.designGenerator.shuffle(args);
          case 'export_design':
            return await this.designGenerator.export(args);
          case 'get_components':
            return await this.designGenerator.getComponents(args);
          case 'analyze_design':
            return await this.designGenerator.analyze(args);
          case 'apply_brand_kit':
            return await this.designGenerator.applyBrandKit(args);
          case 'import_figma':
            return await this.figma.import(args);
          case 'export_to_figma':
            return await this.figma.export(args);
          case 'get_figma_file':
            return await this.figma.getFile(args);
          case 'get_figma_components':
            return await this.figma.getComponents(args);
          case 'get_figma_styles':
            return await this.figma.getStyles(args);
          case 'push_to_github':
            return await this.github.push(args);
          case 'deploy_to_vercel':
            return await this.vercel.deploy(args);
          case 'create_vercel_project':
            return await this.vercel.createProject(args);
          case 'get_vercel_project':
            return await this.vercel.getProject(args);
          case 'delete_vercel_project':
            return await this.vercel.deleteProject(args);
          case 'get_vercel_deployment':
            return await this.vercel.getDeployment(args);
          case 'list_vercel_deployments':
            return await this.vercel.listDeployments(args);
          case 'redeploy_vercel':
            return await this.vercel.redeploy(args);
          case 'set_vercel_domain':
            return await this.vercel.setDomain(args);
          case 'create_vercel_webhook':
            return await this.vercel.createWebhook(args);
          case 'fill_images':
            return await this.media.fillImages(args);
          case 'search_images':
            return await this.media.searchImages(args);
          case 'get_collections':
            return await this.media.getCollections(args);
          case 'get_collection_images':
            return await this.media.getCollectionImages(args);
          case 'download_image':
            return await this.media.downloadImage(args);
          case 'get_image_info':
            return await this.media.getImageInfo(args);
          case 'browse_fonts':
            return await this.fonts.browse(args);
          case 'get_font_details':
            return await this.fonts.getFontDetails(args);
          case 'get_variable_fonts':
            return await this.fonts.getVariableFonts(args);
          case 'generate_font_css':
            return await this.fonts.generateFontCSS(args);
          case 'preview_font':
            return await this.fonts.previewFont(args);
          case 'suggest_font_pairings':
            return await this.fonts.suggestPairings(args);
          case 'get_notion_pages':
            return await this.notion.getPages(args as any);
          case 'create_notion_page':
            return await this.notion.createPage(args as any);
          case 'update_notion_page':
            return await this.notion.updatePage(args as any);
          case 'get_linear_issues':
            return await this.linear.getIssues(args as any);
          case 'create_linear_issue':
            return await this.linear.createIssue(args as any);
          case 'update_linear_issue':
            return await this.linear.updateIssue(args as any);
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${name}`
            );
        }
      } catch (error) {
        console.error(`Error executing tool ${name}:`, error);
        throw new McpError(
          ErrorCode.InternalError,
          `Tool execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        );
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('DesignOS MCP Server running on stdio');
  }
}

// Start the server
const server = new DesignOSServer();
server.run().catch(console.error);
