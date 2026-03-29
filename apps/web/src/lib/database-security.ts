import { db } from '@designos/db';
import { validateInput, schemas } from './security';
import { DatabaseError, ValidationError } from './errors';

// Database query security wrapper
export class SecureDatabase {
  // Secure user lookup with validation
  static async findUser(clerkId: string) {
    try {
      validateInput(schemas.userId, clerkId); // Use userId schema instead of email
      
      return await db.user.findUnique({
        where: { clerkId },
        select: {
          id: true,
          clerkId: true,
          email: true,
          name: true,
          avatar: true,
          plan: true,
          aiGenerationsUsed: true,
          aiGenerationsLimit: true,
          createdAt: true,
          updatedAt: true,
        }
      });
    } catch (error) {
      console.error('Secure user lookup failed:', error);
      throw new DatabaseError('User lookup failed');
    }
  }

  // Secure project query with input sanitization
  static async findUserProjects(userId: string, options: {
    page?: number;
    limit?: number;
    search?: string;
  } = {}) {
    try {
      const { page = 1, limit = 10, search = '' } = options;
      
      // Validate inputs
      validateInput(schemas.userId, userId);
      validateInput(schemas.searchQuery, search);
      const validatedPage = validateInput(schemas.projectId, page.toString());
      const validatedLimit = validateInput(schemas.projectId, limit.toString());

      const sanitizedSearch = search.trim().substring(0, 100);
      
      const where = {
        userId,
        ...(sanitizedSearch && {
          OR: [
            { name: { contains: sanitizedSearch, mode: 'insensitive' as const } },
            { description: { contains: sanitizedSearch, mode: 'insensitive' as const } },
          ],
        }),
      };

      const [projects, total] = await Promise.all([
        db.project.findMany({
          where,
          orderBy: { updatedAt: 'desc' },
          skip: (parseInt(validatedPage) - 1) * Math.min(parseInt(validatedLimit), 50),
          take: Math.min(parseInt(validatedLimit), 50),
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            thumbnail: true,
            framework: true,
            isPublished: true,
            publishedSlug: true,
            createdAt: true,
            updatedAt: true,
            _count: {
              select: {
                versions: true,
                comments: true,
                aiGenerations: true,
              },
            },
          },
        }),
        db.project.count({ where }),
      ]);

      return { projects, total };
    } catch (error) {
      console.error('Secure project query failed:', error);
      throw new DatabaseError('Project query failed');
    }
  }

  // Secure project creation with validation
  static async createProject(userId: string, data: {
    name: string;
    description?: string;
    framework: string;
  }) {
    try {
      // Validate all inputs
      validateInput(schemas.userId, userId);
      validateInput(schemas.projectName, data.name);
      if (data.description) {
        validateInput(schemas.projectDescription, data.description);
      }
      validateInput(schemas.framework, data.framework);

      // Check user's plan limits
      const user = await this.findUser(userId);
      if (!user) {
        throw new DatabaseError('User not found');
      }

      if (user.plan === 'FREE') {
        const projectCount = await db.project.count({
          where: { userId },
        });

        if (projectCount >= 3) {
          throw new ValidationError('Free plan limited to 3 projects');
        }
      }

      // Generate secure slug
      const baseSlug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .substring(0, 50);

      const uniqueSlug = `${baseSlug}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

      // Create project with sanitized data
      const project = await db.project.create({
        data: {
          name: data.name.trim().substring(0, 100),
          description: data.description?.trim().substring(0, 1000),
          framework: data.framework as any,
          slug: uniqueSlug,
          userId,
          htmlContent: '<div class="container"><h1>Welcome to your new project</h1></div>',
          componentTree: { type: 'div', children: [] },
          designTokens: {
            colors: {
              primary: '#3b82f6',
              secondary: '#64748b',
              accent: '#f59e0b',
            },
            typography: {
              fontFamily: 'Inter, sans-serif',
              fontSize: '16px',
            },
            spacing: {
              unit: '1rem',
            },
          },
        },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          framework: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              versions: true,
              comments: true,
              aiGenerations: true,
            },
          },
        },
      });

      return project;
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Secure project creation failed:', error);
      throw new DatabaseError('Project creation failed');
    }
  }

  // Secure AI generation tracking
  static async trackAIGeneration(userId: string, data: {
    projectId?: string;
    prompt: string;
    model: string;
    tokensUsed: number;
    generationTime: number;
  }) {
    try {
      validateInput(schemas.userId, userId);
      if (data.projectId) {
        validateInput(schemas.projectId, data.projectId);
      }

      // Validate and sanitize prompt
      const sanitizedPrompt = data.prompt.trim().substring(0, 2000);
      
      // Check user's AI generation limits
      const user = await this.findUser(userId);
      if (!user) {
        throw new DatabaseError('User not found');
      }

      if (user.aiGenerationsUsed >= user.aiGenerationsLimit) {
        throw new ValidationError('AI generation limit exceeded');
      }

      // Track the generation
      const [generation] = await Promise.all([
        db.aIGeneration.create({
          data: {
            userId,
            projectId: data.projectId,
            prompt: sanitizedPrompt,
            enrichedPrompt: sanitizedPrompt,
            model: data.model,
            tokensInput: Math.max(0, Math.min(data.tokensUsed, 10000)),
            tokensOutput: 0,
            generationMs: Math.max(0, Math.min(data.generationTime, 300000)),
          },
        }),
        db.user.update({
          where: { id: user.id },
          data: {
            aiGenerationsUsed: user.aiGenerationsUsed + 1,
          },
        }),
      ]);

      return generation;
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Secure AI generation tracking failed:', error);
      throw new DatabaseError('AI generation tracking failed');
    }
  }

  // Secure comment creation
  static async createComment(userId: string, projectId: string, data: {
    content: string;
    elementId?: string;
    parentId?: string;
  }) {
    try {
      validateInput(schemas.userId, userId);
      validateInput(schemas.projectId, projectId);
      
      // Validate and sanitize content
      const sanitizedContent = data.content.trim().substring(0, 1000);
      if (sanitizedContent.length < 1) {
        throw new ValidationError('Comment content cannot be empty');
      }

      if (data.elementId) {
        validateInput(schemas.projectId, data.elementId);
      }
      if (data.parentId) {
        validateInput(schemas.projectId, data.parentId);
      }

      // Verify project exists and user has access
      const project = await db.project.findFirst({
        where: {
          id: projectId,
          OR: [
            { userId },
            { 
              organization: { 
                members: { 
                  some: { userId } 
                } 
              } 
            },
          ],
        },
      });

      if (!project) {
        throw new ValidationError('Project not found or access denied');
      }

      const comment = await db.comment.create({
        data: {
          projectId,
          authorId: userId,
          content: sanitizedContent,
          elementId: data.elementId,
          parentId: data.parentId,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      });

      return comment;
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Secure comment creation failed:', error);
      throw new DatabaseError('Comment creation failed');
    }
  }

  // Secure project update
  static async updateProject(userId: string, projectId: string, data: {
    name?: string;
    description?: string;
    htmlContent?: string;
    cssContent?: string;
    jsContent?: string;
    componentTree?: any;
    designTokens?: any;
  }) {
    try {
      validateInput(schemas.userId, userId);
      validateInput(schemas.projectId, projectId);

      // Verify project ownership
      const existingProject = await db.project.findFirst({
        where: {
          id: projectId,
          userId,
        },
      });

      if (!existingProject) {
        throw new ValidationError('Project not found or access denied');
      }

      // Validate and sanitize inputs
      const updateData: any = {};
      
      if (data.name !== undefined) {
        validateInput(schemas.projectName, data.name);
        updateData.name = data.name.trim().substring(0, 100);
      }
      
      if (data.description !== undefined) {
        if (data.description) {
          validateInput(schemas.projectDescription, data.description);
        }
        updateData.description = data.description?.trim().substring(0, 1000);
      }
      
      if (data.htmlContent !== undefined) {
        validateInput(schemas.htmlContent, data.htmlContent);
        updateData.htmlContent = data.htmlContent.substring(0, 1000000); // 1MB limit
      }
      
      if (data.cssContent !== undefined) {
        if (data.cssContent) {
          validateInput(schemas.cssContent, data.cssContent);
        }
        updateData.cssContent = data.cssContent?.substring(0, 500000); // 500KB limit
      }
      
      if (data.jsContent !== undefined) {
        if (data.jsContent) {
          validateInput(schemas.cssContent, data.jsContent); // Reuse CSS validation for size
        }
        updateData.jsContent = data.jsContent?.substring(0, 500000); // 500KB limit
      }

      if (data.componentTree !== undefined) {
        updateData.componentTree = data.componentTree;
      }

      if (data.designTokens !== undefined) {
        updateData.designTokens = data.designTokens;
      }

      const project = await db.project.update({
        where: { id: projectId },
        data: updateData,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          framework: true,
          updatedAt: true,
        },
      });

      return project;
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Secure project update failed:', error);
      throw new DatabaseError('Project update failed');
    }
  }

  // Design-specific methods (using Project table)
  static async saveDesign(userId: string, data: {
    name: string;
    description?: string;
    prompt: string;
    html: string;
    mode: string;
    styles: string[];
    framework: string;
    colorTheme?: string;
    industry?: string;
    tags?: string[];
  }) {
    try {
      validateInput(schemas.userId, userId);
      validateInput(schemas.projectName, data.name);
      if (data.description) {
        validateInput(schemas.projectDescription, data.description);
      }
      validateInput(schemas.htmlContent, data.html);

      // Generate unique slug for design
      const baseSlug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .substring(0, 50);

      const uniqueSlug = `${baseSlug}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

      // Create design as a project
      const design = await db.project.create({
        data: {
          name: data.name.trim().substring(0, 100),
          description: data.description?.trim().substring(0, 1000),
          slug: uniqueSlug,
          htmlContent: data.html.substring(0, 1000000), // 1MB limit
          framework: data.framework as any,
          userId,
          componentTree: {
            type: 'design',
            mode: data.mode,
            styles: data.styles.slice(0, 10),
            colorTheme: data.colorTheme,
            industry: data.industry,
            tags: data.tags?.slice(0, 5) || [],
            prompt: data.prompt.trim().substring(0, 2000),
          },
          designTokens: {
            colors: {
              primary: '#3b82f6',
              secondary: '#64748b',
              accent: '#f59e0b',
            },
            typography: {
              fontFamily: 'Inter, sans-serif',
              fontSize: '16px',
            },
            spacing: {
              unit: '1rem',
            },
          },
        },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          framework: true,
          createdAt: true,
          updatedAt: true,
          componentTree: true,
          htmlContent: true,
        },
      });

      return design;
    } catch (error) {
      console.error('Secure design save failed:', error);
      throw new DatabaseError('Design save failed');
    }
  }

  static async getUserDesigns(userId: string, options: {
    search?: string;
    category?: string;
    limit?: number;
    offset?: number;
    sortBy?: string;
    order?: string;
  }) {
    try {
      validateInput(schemas.userId, userId);
      
      const { 
        search = '', 
        category = '', 
        limit = 20, 
        offset = 0, 
        sortBy = 'date', 
        order = 'desc' 
      } = options;

      // Fetch projects that are designs
      const where = {
        userId,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
          ],
        }),
      };

      const designs = await db.project.findMany({
        where,
        orderBy: { createdAt: order === 'desc' ? 'desc' : 'asc' },
        skip: offset,
        take: Math.min(limit, 100),
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          framework: true,
          createdAt: true,
          updatedAt: true,
          componentTree: true,
          htmlContent: true,
        },
      });

      // Transform to design format
      return designs.map(design => {
        const tree = design.componentTree as any || {};
        return {
          id: design.id,
          name: design.name,
          description: design.description,
          prompt: tree.prompt || '',
          html: design.htmlContent || '',
          mode: tree.mode || 'landing-page',
          styles: tree.styles || [],
          framework: design.framework || 'HTML',
          colorTheme: tree.colorTheme,
          industry: tree.industry,
          tags: tree.tags || [],
          createdAt: design.createdAt,
          updatedAt: design.updatedAt,
        };
      });
    } catch (error) {
      console.error('Secure designs query failed:', error);
      throw new DatabaseError('Designs query failed');
    }
  }

  static async updateDesign(designId: string, userId: string, data: {
    name?: string;
    description?: string;
    html?: string;
    styles?: string[];
    tags?: string[];
  }) {
    try {
      validateInput(schemas.userId, userId);
      
      // Verify ownership
      const existingDesign = await db.project.findFirst({
        where: {
          id: designId,
          userId,
        },
        select: {
          id: true,
          componentTree: true,
        },
      });

      if (!existingDesign) {
        throw new ValidationError('Design not found or access denied');
      }

      // Update component tree and other fields
      const currentTree = existingDesign.componentTree as any || {};
      const updatedTree = {
        ...currentTree,
        ...(data.styles && { styles: data.styles.slice(0, 10) }),
        ...(data.tags && { tags: data.tags.slice(0, 5) }),
      };

      const updateData: any = {
        componentTree: updatedTree,
      };

      if (data.name !== undefined) {
        validateInput(schemas.projectName, data.name);
        updateData.name = data.name.trim().substring(0, 100);
      }
      
      if (data.description !== undefined) {
        if (data.description) {
          validateInput(schemas.projectDescription, data.description);
        }
        updateData.description = data.description?.trim().substring(0, 1000);
      }
      
      if (data.html !== undefined) {
        validateInput(schemas.htmlContent, data.html);
        updateData.htmlContent = data.html.substring(0, 1000000);
      }

      const design = await db.project.update({
        where: { id: designId },
        data: updateData,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          framework: true,
          createdAt: true,
          updatedAt: true,
          componentTree: true,
          htmlContent: true,
        },
      });

      const tree = design.componentTree as any || {};
      return {
        id: design.id,
        name: design.name,
        description: design.description,
        prompt: tree.prompt || '',
        html: design.htmlContent || '',
        mode: tree.mode || 'landing-page',
        styles: tree.styles || [],
        framework: design.framework || 'HTML',
        colorTheme: tree.colorTheme,
        industry: tree.industry,
        tags: tree.tags || [],
        createdAt: design.createdAt,
        updatedAt: design.updatedAt,
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Secure design update failed:', error);
      throw new DatabaseError('Design update failed');
    }
  }

  static async deleteDesign(designId: string, userId: string) {
    try {
      validateInput(schemas.userId, userId);
      
      // Verify ownership and delete
      const design = await db.project.findFirst({
        where: {
          id: designId,
          userId,
        },
      });

      if (!design) {
        return false;
      }

      await db.project.delete({
        where: { id: designId },
      });

      return true;
    } catch (error) {
      console.error('Secure design delete failed:', error);
      throw new DatabaseError('Design delete failed');
    }
  }
}
