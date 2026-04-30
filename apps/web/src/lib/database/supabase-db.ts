import { createAdminClient } from '@/utils/supabase/server'
import { APIKeyCrypto } from '@/lib/api-key-crypto'

// Database service using Supabase client (not direct PostgreSQL)
export class SupabaseDB {
  private static client = createAdminClient()

  static get db() {
    return this.client
  }

  // Notifications
  static async getNotifications(userId: string, filter: 'all' | 'read' | 'unread' = 'all') {
    try {
      let query = this.client.from('notifications').select('*').eq('user_id', userId)
      
      if (filter === 'read') query = query.eq('read', true)
      if (filter === 'unread') query = query.eq('read', false)
      
      const { data, error } = await query.order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching notifications:', error)
      return []
    }
  }

  static async getNotificationCount(userId: string, read?: boolean) {
    try {
      let query = this.client.from('notifications').select('id', { count: 'exact' }).eq('user_id', userId)
      
      if (read !== undefined) query = query.eq('read', read)
      
      const { count, error } = await query
      
      if (error) throw error
      return count || 0
    } catch (error) {
      console.error('Error counting notifications:', error)
      return 0
    }
  }

  static async markNotificationsRead(userId: string, notificationIds?: string[]) {
    try {
      let query = this.client.from('notifications').update({ read: true }).eq('user_id', userId)
      
      if (notificationIds && notificationIds.length > 0) {
        query = query.in('id', notificationIds)
      }
      
      const { error } = await query
      
      if (error) throw error
      return { success: true }
    } catch (error) {
      console.error('Error marking notifications as read:', error)
      return { success: false, error: 'Failed to update notifications' }
    }
  }

  // API Keys
  static async getUserAPIKeys(userId: string) {
    try {
      const { data, error } = await this.client
        .from('user_api_keys')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching API keys:', error)
      return []
    }
  }

  static async createAPIKey(userId: string, keyData: {
    providerType: string
    name: string
    apiKey: string
    customProviderName?: string
    customProviderEndpoint?: string
    customProviderModels?: string
  }) {
    try {
      // Check for existing active key for this provider
      const { data: existingKey } = await this.client
        .from('user_api_keys')
        .select('id')
        .eq('user_id', userId)
        .eq('provider_type', keyData.providerType)
        .eq('is_active', true)
        .single()
      
      if (existingKey) {
        await this.client
          .from('user_api_keys')
          .delete()
          .eq('id', existingKey.id)
      }

      // Find provider by type
      const { data: provider } = await this.client
        .from('ai_providers')
        .select('id')
        .eq('type', keyData.providerType)
        .maybeSingle()
      
      let actualProviderId = provider?.id
      
      if (!provider) {
        // Create the provider
        actualProviderId = keyData.providerType
        const { error: insertError } = await this.client
          .from('ai_providers')
          .insert({
            id: actualProviderId,
            name: keyData.customProviderName || keyData.providerType.charAt(0).toUpperCase() + keyData.providerType.slice(1),
            type: keyData.providerType,
            is_active: true,
            priority: 10,
          })
        if (insertError) {
          console.error('Error creating missing AI provider:', insertError)
        }
      }

      // Create masked version of API key
      const maskedKey = keyData.apiKey.length > 8 
        ? keyData.apiKey.substring(0, 8) + '...' 
        : keyData.apiKey

      // Encrypt the key
      const encryptedData = APIKeyCrypto.encryptKey(keyData.apiKey)

      const { data, error } = await this.client
        .from('user_api_keys')
        .insert({
          user_id: userId,
          provider_id: actualProviderId,
          provider_type: keyData.providerType,
          name: keyData.name,
          key_hash: maskedKey,
          encrypted_key: encryptedData.encrypted,
          metadata: {
            iv: encryptedData.iv,
            tag: encryptedData.tag
          },
          is_active: true,
          custom_provider_name: keyData.customProviderName,
          custom_provider_endpoint: keyData.customProviderEndpoint,
          custom_provider_models: keyData.customProviderModels,
        })
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error creating API key:', error)
      return { success: false, error: 'Failed to create API key' }
    }
  }

  static async updateAPIKey(keyId: string, userId: string, updates: {
    name?: string
    isActive?: boolean
  }) {
    try {
      // Verify ownership
      const { data: existingKey } = await this.client
        .from('user_api_keys')
        .select('id')
        .eq('id', keyId)
        .eq('user_id', userId)
        .single()
      
      if (!existingKey) {
        return { success: false, error: 'API key not found' }
      }

      const { data, error } = await this.client
        .from('user_api_keys')
        .update({
          ...(updates.name && { name: updates.name }),
          ...(updates.isActive !== undefined && { is_active: updates.isActive }),
          updated_at: new Date().toISOString()
        })
        .eq('id', keyId)
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error updating API key:', error)
      return { success: false, error: 'Failed to update API key' }
    }
  }

  static async deleteAPIKey(keyId: string, userId: string) {
    try {
      // Verify ownership
      const { data: existingKey } = await this.client
        .from('user_api_keys')
        .select('id')
        .eq('id', keyId)
        .eq('user_id', userId)
        .single()
      
      if (!existingKey) {
        return { success: false, error: 'API key not found' }
      }

      const { error } = await this.client
        .from('user_api_keys')
        .delete()
        .eq('id', keyId)
      
      if (error) throw error
      return { success: true }
    } catch (error) {
      console.error('Error deleting API key:', error)
      return { success: false, error: 'Failed to delete API key' }
    }
  }

  // User Preferences
  static async updateUserPreferences(userId: string, preferences: {
    emailNotifications?: boolean
    projectUpdates?: boolean
    marketingEmails?: boolean
  }) {
    try {
      const { data, error } = await this.client
        .from('users')
        .update({
          public_metadata: preferences
        })
        .eq('id', userId)
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error updating preferences:', error)
      return { success: false, error: 'Failed to update preferences' }
    }
  }

  static async updateUserProfile(userId: string, profile: {
    name?: string
  }) {
    try {
      const { data, error } = await this.client
        .from('users')
        .update(profile)
        .eq('id', userId)
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error updating profile:', error)
      return { success: false, error: 'Failed to update profile' }
    }
  }

  // Projects
  static async getProjects(userId: string) {
    try {
      const { data, error } = await this.client
        .from('projects')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
      
      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching projects:', error)
      return []
    }
  }

  static async createProject(userId: string, projectData: any) {
    try {
      const { data, error } = await this.client
        .from('projects')
        .insert({
          ...projectData,
          user_id: userId,
        })
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error creating project:', error)
      return { success: false, error: 'Failed to create project' }
    }
  }

  static async updateProject(projectId: string, userId: string, updates: any) {
    try {
      const { data, error } = await this.client
        .from('projects')
        .update(updates)
        .eq('id', projectId)
        .eq('user_id', userId)
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error updating project:', error)
      return { success: false, error: 'Failed to update project' }
    }
  }

  static async deleteProject(projectId: string, userId: string) {
    try {
      const { error } = await this.client
        .from('projects')
        .delete()
        .eq('id', projectId)
        .eq('user_id', userId)
      
      if (error) throw error
      return { success: true }
    } catch (error) {
      console.error('Error deleting project:', error)
      return { success: false, error: 'Failed to delete project' }
    }
  }

  // Project Screens
  static async getProjectScreens(projectId: string, userId: string) {
    try {
      const { data, error } = await this.client
        .from('project_screens')
        .select('*')
        .eq('project_id', projectId)
        .order('screen_order', { ascending: true })
      
      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching project screens:', error)
      return []
    }
  }

  static async createProjectScreen(projectId: string, screenData: any) {
    try {
      const { data, error } = await this.client
        .from('project_screens')
        .insert({
          ...screenData,
          project_id: projectId,
        })
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error creating project screen:', error)
      return { success: false, error: 'Failed to create project screen' }
    }
  }

  // User Sessions
  static async createUserSession(sessionData: any) {
    try {
      const { data, error } = await this.client
        .from('user_sessions')
        .insert(sessionData)
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error creating user session:', error)
      return { success: false, error: 'Failed to create user session' }
    }
  }

  // Usage Logs
  static async createUsageLog(userId: string, logData: any) {
    try {
      const { data, error } = await this.client
        .from('usage_logs')
        .insert({
          ...logData,
          user_id: userId,
        })
        .select()
        .single()
      
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Error creating usage log:', error)
      return { success: false, error: 'Failed to create usage log' }
    }
  }

  // Templates
  static async getTemplates() {
    try {
      const { data, error } = await this.client
        .from('templates')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching templates:', error)
      return []
    }
  }

  // Folders
  static async getFolders(userId: string) {
    try {
      const { data, error } = await this.client
        .from('folders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching folders:', error)
      return []
    }
  }

  // Search
  static async searchUserContent(userId: string, query: string) {
    try {
      const [projects, folders] = await Promise.all([
        this.client
          .from('projects')
          .select('id, name, description')
          .eq('user_id', userId)
          .or(`name.ilike.%${query}%,description.ilike.%${query}%`),
        this.client
          .from('folders')
          .select('id, name, description')
          .eq('user_id', userId)
          .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      ])

      return {
        projects: projects.data || [],
        folders: folders.data || []
      }
    } catch (error) {
      console.error('Error searching content:', error)
      return { projects: [], folders: [] }
    }
  }

  // Shortcuts - Note: This table may not exist in Supabase yet, so handle gracefully
  static async getUserShortcuts(userId: string) {
    try {
      const { data, error } = await this.client
        .from('keyboard_shortcuts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
      
      if (error) {
        console.warn('Shortcuts table not found, returning empty array:', error.message)
        return []
      }
      return data || []
    } catch (error) {
      console.error('Error fetching shortcuts:', error)
      return []
    }
  }

  static async updateUserShortcuts(userId: string, shortcuts: any[]) {
    try {
      // Delete existing shortcuts
      const { error: deleteError } = await this.client
        .from('keyboard_shortcuts')
        .delete()
        .eq('user_id', userId)
      
      if (deleteError && deleteError.code !== 'PGRST116') {
        throw deleteError
      }
      
      // Insert new shortcuts
      if (shortcuts.length > 0) {
        const { error: insertError } = await this.client
          .from('keyboard_shortcuts')
          .insert(
            shortcuts.map(shortcut => ({
              ...shortcut,
              user_id: userId,
            }))
          )
        
        if (insertError) throw insertError
      }
      
      return { success: true }
    } catch (error) {
      console.error('Error updating shortcuts:', error)
      return { success: false, error: 'Failed to update shortcuts' }
    }
  }
}
