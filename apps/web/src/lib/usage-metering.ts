import { CacheService } from '@/lib/cache'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export interface UsageLimits {
  aiGenerations: number
  projects: number
  teamMembers: number
  storage: number // in MB
  customDomains: number
  apiCalls: number
}

export interface UsageStats {
  aigenerationsused: number
  projectsUsed: number
  teamMembersUsed: number
  storageUsed: number // in MB
  customDomainsUsed: number
  apiCallsUsed: number
}

// Helper function to get Supabase client
async function getSupabaseClient() {
  const cookieStore = await cookies()
  return createClient(cookieStore)
}

export class UsageMetering {
  private static readonly CACHE_TTL = 300 // 5 minutes

  static async getPlanLimits(plan: string): Promise<UsageLimits> {
    const cacheKey = `plan:limits:${plan}`
    
    // Try to get from cache first
    const cached = await CacheService.get(cacheKey)
    if (cached) {
      return cached as UsageLimits
    }

    const planLimits: Record<string, UsageLimits> = {
      FREE: {
        aiGenerations: 10,
        projects: 3,
        teamMembers: 1,
        storage: 100, // 100MB
        customDomains: 0,
        apiCalls: 100
      },
      PRO: {
        aiGenerations: 100,
        projects: 50,
        teamMembers: 10,
        storage: 10000, // 10GB
        customDomains: 5,
        apiCalls: 10000
      },
      ENTERPRISE: {
        aiGenerations: -1, // Unlimited
        projects: -1,
        teamMembers: -1,
        storage: -1,
        customDomains: -1,
        apiCalls: -1
      }
    }

    const limits = planLimits[plan] || planLimits.FREE

    // Cache the result
    await CacheService.set(cacheKey, limits, { ttl: this.CACHE_TTL })
    
    return limits
  }

  static async getUserUsage(user_id: string): Promise<UsageStats> {
    const cacheKey = `usage:stats:${user_id}`
    
    // Try to get from cache first
    const cached = await CacheService.get(cacheKey)
    if (cached) {
      return cached as UsageStats
    }

    // Get current month start
    const currentMonthStart = new Date()
    currentMonthStart.setDate(1)
    currentMonthStart.setHours(0, 0, 0, 0)

    const supabase = await getSupabaseClient()
    
    // Get AI generations count
    const { count: aiGenerationsCount } = await supabase
      .from('ai_generations')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user_id)
      .gte('created_at', currentMonthStart.toISOString())
    
    // Get projects count
    const { count: projectsCount } = await supabase
      .from('projects')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user_id)
      .gte('created_at', currentMonthStart.toISOString())
    
    const aiGenerationsResult = { count: aiGenerationsCount || 0 }
    const projectsResult = { count: projectsCount || 0 }

    const usage: UsageStats = {
      aigenerationsused: aiGenerationsResult.count || 0,
      projectsUsed: projectsResult.count || 0,
      teamMembersUsed: 0, // Simplified
      storageUsed: 0, // Simplified
      customDomainsUsed: 0, // Simplified
      apiCallsUsed: 0 // Simplified
    }

    // Cache the result
    await CacheService.set(cacheKey, usage, { ttl: this.CACHE_TTL })
    
    return usage
  }

  static async checkUsageLimit(
    user_id: string, 
    resourceType: keyof UsageLimits,
    amount: number = 1
  ): Promise<{ allowed: boolean; reason?: string; usage?: UsageStats; limits?: UsageLimits }> {
    const supabase = await getSupabaseClient()
    
    // Get user data
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('plan')
      .eq('id', user_id)
      .single()
    
    if (userError || !userData) {
      return { allowed: false, reason: 'User not found' }
    }
    
    const user = userData

    if (!user) {
      return { allowed: false, reason: 'User not found' }
    }

    const [limits, usage] = await Promise.all([
      this.getPlanLimits(user.plan),
      this.getUserUsage(user_id)
    ])

    const limit = limits[resourceType]
    const currentUsage = usage[resourceType as keyof UsageStats] as number

    // Unlimited plans
    if (limit === -1) {
      return { allowed: true, usage, limits }
    }

    // Check if adding the amount would exceed the limit
    if (currentUsage + amount > limit) {
      return {
        allowed: false,
        reason: `Usage limit exceeded for ${resourceType}. Current: ${currentUsage}, Limit: ${limit}, Requested: ${amount}`,
        usage,
        limits
      }
    }

    return { allowed: true, usage, limits }
  }

  static async recordUsage(
    user_id: string,
    resourceType: keyof UsageLimits,
    amount: number = 1,
    metadata?: any
  ): Promise<void> {
    // Invalidate cache for this user
    await CacheService.set(`usage:stats:${user_id}`, null, { ttl: 0 })

    const supabase = await getSupabaseClient()
    
    // Record usage in database
    const { error } = await supabase
      .from('usage_logs')
      .insert({
        user_id: user_id,
        resource_type: resourceType,
        amount,
        created_at: new Date().toISOString()
      })
    
    if (error) {
      console.error('Error recording usage:', error)
    }
  }

  static async getUsageSummary(user_id: string): Promise<{
    usage: UsageStats
    limits: UsageLimits
    remaining: Record<string, number>
    usagePercentage: Record<string, number>
  }> {
    const [usage, limits] = await Promise.all([
      this.getUserUsage(user_id),
      this.getPlanLimits('PRO') // Default to PRO for now
    ])

    const remaining: Record<string, number> = {}
    const usagePercentage: Record<string, number> = {}

    Object.keys(limits).forEach(key => {
      const limit = limits[key as keyof UsageLimits]
      const used = usage[key as keyof UsageStats] as number
      
      if (limit === -1) {
        remaining[key] = -1 // Unlimited
        usagePercentage[key] = 0
      } else {
        remaining[key] = Math.max(0, limit - used)
        usagePercentage[key] = Math.min(100, (used / limit) * 100)
      }
    })

    return {
      usage,
      limits,
      remaining,
      usagePercentage
    }
  }

  static async resetMonthlyUsage(user_id: string): Promise<void> {
    const supabase = await getSupabaseClient()
    
    // Delete usage logs for this user (reset monthly usage)
    const { error } = await supabase
      .from('usage_logs')
      .delete()
      .eq('user_id', user_id)
    
    if (error) {
      console.error('Error resetting usage:', error)
    }

    // Clear cache
    await CacheService.set(`usage:stats:${user_id}`, null, { ttl: 0 })
  }
}
