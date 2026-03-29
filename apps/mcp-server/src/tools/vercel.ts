import axios from 'axios';
import { z } from 'zod';
import crypto from 'crypto';

const DeployToVercelSchema = z.object({
  designId: z.string(),
  projectName: z.string(),
  domain: z.string().optional(),
  environment: z.enum(['production', 'preview', 'development']).optional(),
  framework: z.enum(['nextjs', 'react', 'vue', 'angular', 'svelte', 'nuxt', 'gatsby', 'other']).optional(),
  buildCommand: z.string().optional(),
  installCommand: z.string().optional(),
  outputDirectory: z.string().optional(),
  nodeVersion: z.string().optional(),
  envVars: z.record(z.string()).optional(),
});

const CreateProjectSchema = z.object({
  name: z.string(),
  framework: z.enum(['nextjs', 'react', 'vue', 'angular', 'svelte', 'nuxt', 'gatsby', 'other']).optional(),
  buildCommand: z.string().optional(),
  devCommand: z.string().optional(),
  installCommand: z.string().optional(),
  outputDirectory: z.string().optional(),
  rootDirectory: z.string().optional(),
  nodeVersion: z.string().optional(),
  envVars: z.record(z.string()).optional(),
  teamId: z.string().optional(),
});

const GetProjectSchema = z.object({
  projectName: z.string(),
  teamId: z.string().optional(),
});

const DeleteProjectSchema = z.object({
  projectName: z.string(),
  teamId: z.string().optional(),
});

const GetDeploymentSchema = z.object({
  deploymentId: z.string(),
  teamId: z.string().optional(),
});

const ListDeploymentsSchema = z.object({
  projectName: z.string(),
  limit: z.number().optional(),
  target: z.enum(['production', 'preview']).optional(),
  teamId: z.string().optional(),
});

const RedeploySchema = z.object({
  deploymentId: z.string(),
  teamId: z.string().optional(),
});

const SetDomainSchema = z.object({
  projectName: z.string(),
  domain: z.string(),
  teamId: z.string().optional(),
});

const CreateWebhookSchema = z.object({
  projectName: z.string(),
  url: z.string(),
  events: z.array(z.string()).optional(),
  secret: z.string().optional(),
  teamId: z.string().optional(),
});

export class VercelIntegration {
  private accessToken: string;
  private teamId?: string;
  private baseUrl = 'https://api.vercel.com';

  constructor() {
    this.accessToken = process.env.VERCEL_ACCESS_TOKEN || '';
    this.teamId = process.env.VERCEL_TEAM_ID;
  }

  async deploy(args: unknown) {
    const { 
      designId, 
      projectName, 
      domain, 
      environment = 'preview',
      framework = 'other',
      buildCommand,
      installCommand,
      outputDirectory,
      nodeVersion,
      envVars
    } = DeployToVercelSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      // Load design from DesignOS
      const designData = await this.loadDesign(designId);
      const deploymentFiles = await this.prepareDeploymentFiles(designData, framework);

      // Create or get project
      const project = await this.createOrUpdateProject(projectName, {
        framework,
        buildCommand,
        installCommand,
        outputDirectory,
        nodeVersion,
        envVars,
      });

      // Deploy to Vercel
      const deployment = await this.createDeployment(project.id, deploymentFiles, environment);

      // Set custom domain if provided
      if (domain) {
        await this.setCustomDomain(project.id, domain);
      }

      // Set up webhook for deployment status
      await this.setupWebhook(project.id, designId);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              designId,
              projectName,
              environment,
              framework,
              deployment: {
                id: deployment.id,
                url: deployment.url,
                status: deployment.readyState,
                alias: deployment.alias,
                inspectorUrl: deployment.inspectorUrl,
              },
              project: {
                id: project.id,
                name: project.name,
                link: project.link,
                framework: project.framework,
              },
              domain: domain || null,
              webhook: 'configured',
              buildSettings: {
                buildCommand: buildCommand || null,
                installCommand: installCommand || null,
                outputDirectory: outputDirectory || null,
                nodeVersion: nodeVersion || null,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        
        if (status === 401) {
          throw new Error('Invalid Vercel access token. Please check your token and try again.');
        } else if (status === 403) {
          throw new Error('Access denied. Please ensure token has proper permissions for this project.');
        } else if (status === 404) {
          throw new Error('Project not found or access denied.');
        } else {
          throw new Error(`Vercel API error (${status}): ${message}`);
        }
      }
      
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error during Vercel deployment',
            }, null, 2),
          },
        ],
      };
    }
  }

  async createProject(args: unknown) {
    const parsed = CreateProjectSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      const projectData = {
        name: parsed.name,
        framework: parsed.framework || 'other',
        rootDirectory: parsed.rootDirectory || '',
        buildCommand: parsed.buildCommand || null,
        devCommand: parsed.devCommand || null,
        installCommand: parsed.installCommand || null,
        outputDirectory: parsed.outputDirectory || null,
        nodeVersion: parsed.nodeVersion || '18.x',
      };

      const response = await axios.post(`${this.baseUrl}/v9/projects`, projectData, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(parsed.teamId && { params: { teamId: parsed.teamId } }),
      });

      // Set environment variables if provided
      if (parsed.envVars && Object.keys(parsed.envVars).length > 0) {
        await this.setEnvironmentVariables(response.data.id, parsed.envVars, parsed.teamId);
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              project: {
                id: response.data.id,
                name: response.data.name,
                framework: response.data.framework,
                link: response.data.link,
                buildCommand: response.data.buildCommand,
                installCommand: response.data.installCommand,
                outputDirectory: response.data.outputDirectory,
                nodeVersion: response.data.nodeVersion,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to create project: ${message}`);
      }
      throw new Error('Failed to create project');
    }
  }

  async getProject(args: unknown) {
    const { projectName, teamId } = GetProjectSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      const response = await axios.get(`${this.baseUrl}/v9/projects/${projectName}`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(teamId && { params: { teamId } }),
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              project: {
                id: response.data.id,
                name: response.data.name,
                framework: response.data.framework,
                link: response.data.link,
                buildCommand: response.data.buildCommand,
                devCommand: response.data.devCommand,
                installCommand: response.data.installCommand,
                outputDirectory: response.data.outputDirectory,
                rootDirectory: response.data.rootDirectory,
                nodeVersion: response.data.nodeVersion,
                createdAt: response.data.createdAt,
                updatedAt: response.data.updatedAt,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 404) {
          throw new Error('Project not found');
        }
      }
      throw new Error('Failed to get project information');
    }
  }

  async deleteProject(args: unknown) {
    const { projectName, teamId } = DeleteProjectSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      await axios.delete(`${this.baseUrl}/v9/projects/${projectName}`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(teamId && { params: { teamId } }),
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              message: `Project ${projectName} deleted successfully`,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 404) {
          throw new Error('Project not found');
        } else if (status === 403) {
          throw new Error('Access denied. You may not have permission to delete this project.');
        }
      }
      throw new Error('Failed to delete project');
    }
  }

  async getDeployment(args: unknown) {
    const { deploymentId, teamId } = GetDeploymentSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      const response = await axios.get(`${this.baseUrl}/v13/deployments/${deploymentId}`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(teamId && { params: { teamId } }),
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              deployment: {
                id: response.data.id,
                url: response.data.url,
                status: response.data.readyState,
                created: response.data.createdAt,
                updated: response.data.updatedAt,
                alias: response.data.alias,
                inspectorUrl: response.data.inspectorUrl,
                target: response.data.target,
                project: response.data.project?.name,
                team: response.data.team?.name,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 404) {
          throw new Error('Deployment not found');
        }
      }
      throw new Error('Failed to get deployment information');
    }
  }

  async listDeployments(args: unknown) {
    const { projectName, limit = 20, target, teamId } = ListDeploymentsSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      const params: any = { limit };
      if (target) params.target = target;
      if (teamId) params.teamId = teamId;

      const response = await axios.get(`${this.baseUrl}/v6/projects/${projectName}/deployments`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        params,
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              deployments: response.data.deployments.map((deployment: any) => ({
                id: deployment.id,
                url: deployment.url,
                status: deployment.readyState,
                created: deployment.createdAt,
                updated: deployment.updatedAt,
                alias: deployment.alias,
                inspectorUrl: deployment.inspectorUrl,
                target: deployment.target,
              })),
              total: response.data.deployments.length,
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 404) {
          throw new Error('Project not found');
        }
      }
      throw new Error('Failed to list deployments');
    }
  }

  async redeploy(args: unknown) {
    const { deploymentId, teamId } = RedeploySchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      const response = await axios.post(`${this.baseUrl}/v13/deployments/${deploymentId}/redeploy`, {}, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(teamId && { params: { teamId } }),
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              deployment: {
                id: response.data.id,
                url: response.data.url,
                status: response.data.readyState,
                created: response.data.createdAt,
                inspectorUrl: response.data.inspectorUrl,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 404) {
          throw new Error('Deployment not found');
        }
      }
      throw new Error('Failed to redeploy');
    }
  }

  async setDomain(args: unknown) {
    const { projectName, domain, teamId } = SetDomainSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      const response = await axios.post(`${this.baseUrl}/v9/projects/${projectName}/domains`, {
        name: domain,
      }, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(teamId && { params: { teamId } }),
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              domain: {
                name: response.data.name,
                apexName: response.data.apexName,
                verified: response.data.verified,
                verificationCode: response.data.verificationCode,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to set custom domain: ${message}`);
      }
      throw new Error('Failed to set custom domain');
    }
  }

  async createWebhook(args: unknown) {
    const { projectName, url, events = ['deployment.created', 'deployment.ready'], secret, teamId } = CreateWebhookSchema.parse(args);

    if (!this.accessToken) {
      throw new Error('Vercel access token is required');
    }

    try {
      const response = await axios.post(`${this.baseUrl}/v1/webhooks`, {
        projectName,
        url,
        events,
        secret: secret || crypto.randomBytes(16).toString('hex'),
      }, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(teamId && { params: { teamId } }),
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              webhook: {
                id: response.data.id,
                url: response.data.url,
                events: response.data.events,
                createdAt: response.data.createdAt,
              },
            }, null, 2),
          },
        ],
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || error.message;
        throw new Error(`Failed to create webhook: ${message}`);
      }
      throw new Error('Failed to create webhook');
    }
  }

  private async loadDesign(designId: string): Promise<any> {
    // In a real implementation, this would load from database
    return {
      id: designId,
      html: '<div class="design">Generated design content</div>',
      css: '.design { color: #333; }',
      js: '// JavaScript code',
      metadata: {
        title: 'Generated Design',
        description: 'Design generated by DesignOS',
        framework: 'html',
        style: 'modern',
      },
    };
  }

  private async prepareDeploymentFiles(design: any, framework: string = 'other'): Promise<any[]> {
    const files = [
      {
        file: 'index.html',
        data: this.generateHtmlFile(design),
      },
      {
        file: 'styles.css',
        data: design.css,
      },
      {
        file: 'script.js',
        data: design.js,
      },
    ];

    // Add framework-specific files
    if (framework === 'nextjs') {
      files.push(
        {
          file: 'package.json',
          data: JSON.stringify({
            name: 'designos-nextjs-app',
            version: '0.1.0',
            private: true,
            scripts: {
              dev: 'next dev',
              build: 'next build',
              start: 'next start',
            },
            dependencies: {
              next: 'latest',
              react: 'latest',
              'react-dom': 'latest',
            },
          }, null, 2),
        },
        {
          file: 'next.config.js',
          data: `/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;`,
        },
        {
          file: 'pages/index.js',
          data: `import Head from 'next/head';

export default function Home() {
  return (
    <div>
      <Head>
        <title>${design.metadata.title}</title>
        <meta name="description" content="${design.metadata.description}" />
      </Head>
      <div dangerouslySetInnerHTML={{ __html: \`${design.html}\` }} />
    </div>
  );
}`,
        }
      );
    }

    // Add vercel.json configuration
    files.push({
      file: 'vercel.json',
      data: JSON.stringify({
        version: 2,
        builds: [
          {
            src: 'index.html',
            use: '@vercel/static',
          },
        ],
        routes: [
          {
            src: '/styles.css',
            dest: '/styles.css',
          },
          {
            src: '/script.js',
            dest: '/script.js',
          },
          {
            src: '/(.*)',
            dest: '/index.html',
          },
        ],
      }, null, 2),
    });

    return files;
  }

  private generateHtmlFile(design: any): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${design.metadata.title}</title>
    <meta name="description" content="${design.metadata.description}">
    <link rel="stylesheet" href="/styles.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
    ${design.html}
    <script src="/script.js"></script>
</body>
</html>`;
  }

  private async createOrUpdateProject(projectName: string, options: {
    framework?: string;
    buildCommand?: string;
    installCommand?: string;
    outputDirectory?: string;
    nodeVersion?: string;
    envVars?: Record<string, string>;
  }): Promise<any> {
    try {
      // Try to get existing project
      const response = await axios.get(`${this.baseUrl}/v8/projects/${projectName}`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(this.teamId && { params: { teamId: this.teamId } }),
      });

      // Update project if options are provided
      if (options.framework || options.buildCommand || options.installCommand) {
        const updateData = {
          framework: options.framework || response.data.framework,
          buildCommand: options.buildCommand || response.data.buildCommand,
          installCommand: options.installCommand || response.data.installCommand,
          outputDirectory: options.outputDirectory || response.data.outputDirectory,
          nodeVersion: options.nodeVersion || response.data.nodeVersion,
        };

        const updateResponse = await axios.patch(`${this.baseUrl}/v9/projects/${projectName}`, updateData, {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
          ...(this.teamId && { params: { teamId: this.teamId } }),
        });

        return updateResponse.data;
      }

      return response.data;
    } catch (error) {
      // Project doesn't exist, create new one
      const createData = {
        name: projectName,
        framework: options.framework || 'other',
        rootDirectory: '',
        buildCommand: options.buildCommand || null,
        devCommand: null,
        installCommand: options.installCommand || null,
        outputDirectory: options.outputDirectory || null,
        nodeVersion: options.nodeVersion || '18.x',
      };

      const createResponse = await axios.post(`${this.baseUrl}/v9/projects`, createData, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(this.teamId && { params: { teamId: this.teamId } }),
      });

      // Set environment variables if provided
      if (options.envVars && Object.keys(options.envVars).length > 0) {
        await this.setEnvironmentVariables(createResponse.data.id, options.envVars);
      }

      return createResponse.data;
    }
  }

  private async createDeployment(projectId: string, files: any[], environment: string): Promise<any> {
    const deploymentData = {
      name: `designos-deployment-${Date.now()}`,
      project: projectId,
      target: environment === 'production' ? 'production' : undefined,
      files: files.map(file => ({
        file: file.file,
        data: file.data,
      })),
      builds: [
        {
          use: '@vercel/static',
          src: 'index.html',
        },
      ],
      routes: [
        {
          src: '/styles.css',
          dest: '/styles.css',
        },
        {
          src: '/script.js',
          dest: '/script.js',
        },
        {
          src: '/(.*)',
          dest: '/index.html',
        },
      ],
    };

    const response = await axios.post(`${this.baseUrl}/v13/deployments`, deploymentData, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
      ...(this.teamId && { params: { teamId: this.teamId } }),
    });

    return response.data;
  }

  private async setCustomDomain(projectId: string, domain: string): Promise<void> {
    try {
      await axios.post(`${this.baseUrl}/v9/projects/${projectId}/domains`, {
        name: domain,
      }, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(this.teamId && { params: { teamId: this.teamId } }),
      });
    } catch (error) {
      console.warn('Failed to set custom domain:', error);
    }
  }

  private async setupWebhook(projectId: string, designId: string): Promise<void> {
    try {
      // In a real implementation, this would set up a webhook to notify DesignOS
      // when deployment status changes
      const webhookUrl = `${process.env.DESIGNOS_WEBHOOK_URL}/vercel/deployment-status`;
      
      await axios.post(`${this.baseUrl}/v1/webhooks`, {
        projectId,
        url: webhookUrl,
        events: ['deployment.created', 'deployment.ready', 'deployment.error'],
        secret: process.env.VERCEL_WEBHOOK_SECRET || crypto.randomBytes(16).toString('hex'),
      }, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        ...(this.teamId && { params: { teamId: this.teamId } }),
      });
    } catch (error) {
      console.warn('Failed to setup webhook:', error);
    }
  }

  private async setEnvironmentVariables(projectId: string, envVars: Record<string, string>, teamId?: string): Promise<void> {
    try {
      const promises = Object.entries(envVars).map(([key, value]) => 
        axios.post(`${this.baseUrl}/v9/projects/${projectId}/env`, {
          key,
          value,
          type: 'plain',
          target: ['production', 'preview', 'development'],
        }, {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
          ...(teamId && { params: { teamId } }),
        })
      );

      await Promise.all(promises);
    } catch (error) {
      console.warn('Failed to set environment variables:', error);
    }
  }
}
