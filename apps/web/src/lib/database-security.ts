import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { validateInput, schemas } from './security';
import { DatabaseError, ValidationError } from './errors';

// Database query security wrapper
export class SecureDatabase {
  // Initialize Supabase client
  private static async getClient() {
    const cookieStore = await cookies();
    return createClient(cookieStore);
  }

  // Secure user lookup with validation
  static async findUser(clerkId: string) {
    try {
      validateInput(schemas.userId, clerkId);
      
      const supabase = await this.getClient();
      const { data } = await supabase
        .from('users')
        .select(`
          id,
          clerk_id,
          email,
          name,
          avatar,
          plan,
          ai_generations_used,
          ai_generations_limit,
          created_at,
          updated_at
        `)
        .eq('clerk_id', clerkId)
        .single();
      
      return data;
    } catch (error) {
      console.error('Secure user lookup failed:', error);
      throw new DatabaseError('User lookup failed');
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
      
      const supabase = await this.getClient();
      
      // Verify ownership
      const { data: existingDesign } = await supabase
        .from('projects')
        .select('id, component_tree')
        .eq('id', designId)
        .eq('user_id', userId)
        .single();

      if (!existingDesign) {
        throw new ValidationError('Design not found or access denied');
      }

      // Update component tree and other fields
      const currentTree = existingDesign.component_tree as any || {};
      const updatedTree = {
        ...currentTree,
        ...(data.styles && { styles: data.styles.slice(0, 10) }),
        ...(data.tags && { tags: data.tags.slice(0, 5) }),
      };

      const updateData: any = {
        component_tree: updatedTree,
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
        updateData.html_content = data.html.substring(0, 1000000);
      }

      const { data: design } = await supabase
        .from('projects')
        .update(updateData)
        .eq('id', designId)
        .select(`
          id,
          name,
          slug,
          description,
          framework,
          created_at,
          updated_at,
          component_tree,
          html_content
        `)
        .single();

      if (!design) {
        throw new DatabaseError('Failed to update design');
      }

      const tree = design.component_tree as any || {};
      return {
        id: design.id,
        name: design.name,
        description: design.description,
        prompt: tree.prompt || '',
        html: design.html_content || '',
        mode: tree.mode || 'landing-page',
        styles: tree.styles || [],
        framework: design.framework || 'HTML',
        colorTheme: tree.colorTheme,
        industry: tree.industry,
        tags: tree.tags || [],
        createdAt: design.created_at,
        updatedAt: design.updated_at,
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      console.error('Secure design update failed:', error);
      throw new DatabaseError('Design update failed');
    }
  }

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

      const supabase = await this.getClient();
      
      // Generate unique slug for design
      const baseSlug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .substring(0, 50);

      const uniqueSlug = `${baseSlug}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

      // Create design as a project
      const { data: design } = await supabase
        .from('projects')
        .insert({
          name: data.name.trim().substring(0, 100),
          description: data.description?.trim().substring(0, 1000),
          slug: uniqueSlug,
          html_content: data.html.substring(0, 1000000), // 1MB limit
          framework: data.framework,
          user_id: userId,
          component_tree: {
            type: 'design',
            mode: data.mode,
            styles: data.styles.slice(0, 10),
            colorTheme: data.colorTheme,
            industry: data.industry,
            tags: data.tags?.slice(0, 5) || [],
            prompt: data.prompt.trim().substring(0, 2000),
          },
        })
        .select(`
          id,
          name,
          slug,
          description,
          framework,
          created_at,
          updated_at,
          component_tree,
          html_content
        `)
        .single();

      if (!design) {
        throw new DatabaseError('Failed to save design');
      }

      const tree = design.component_tree as any || {};
      return {
        id: design.id,
        name: design.name,
        slug: design.slug,
        description: design.description,
        prompt: tree.prompt || '',
        html: design.html_content || '',
        mode: tree.mode || 'landing-page',
        styles: tree.styles || [],
        framework: design.framework || 'HTML',
        colorTheme: tree.colorTheme,
        industry: tree.industry,
        tags: tree.tags || [],
        createdAt: design.created_at,
        updatedAt: design.updated_at,
      };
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
        limit = 20, 
        offset = 0, 
        order = 'desc' 
      } = options;

      const supabase = await this.getClient();
      
      let query = supabase
        .from('projects')
        .select(`
          id,
          name,
          slug,
          description,
          framework,
          created_at,
          updated_at,
          component_tree,
          html_content
        `)
        .eq('user_id', userId);

      if (search) {
        query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
      }

      const { data: designs } = await query
        .order('created_at', { ascending: order === 'asc' })
        .range(offset, offset + limit - 1);

      // Transform to design format
      return (designs || []).map(design => {
        const tree = design.component_tree as any || {};
        return {
          id: design.id,
          name: design.name,
          description: design.description,
          prompt: tree.prompt || '',
          html: design.html_content || '',
          mode: tree.mode || 'landing-page',
          styles: tree.styles || [],
          framework: design.framework || 'HTML',
          colorTheme: tree.colorTheme,
          industry: tree.industry,
          tags: tree.tags || [],
          createdAt: design.created_at,
          updatedAt: design.updated_at,
        };
      });
    } catch (error) {
      console.error('Secure designs query failed:', error);
      throw new DatabaseError('Designs query failed');
    }
  }

  static async deleteDesign(designId: string, userId: string) {
    try {
      validateInput(schemas.userId, userId);
      
      const supabase = await this.getClient();
      
      // Verify ownership
      const { data: existingDesign } = await supabase
        .from('projects')
        .select('id')
        .eq('id', designId)
        .eq('user_id', userId)
        .single();

      if (!existingDesign) {
        return false;
      }

      await supabase
        .from('projects')
        .delete()
        .eq('id', designId);

      return true;
    } catch (error) {
      console.error('Secure design delete failed:', error);
      throw new DatabaseError('Design delete failed');
    }
  }
}
