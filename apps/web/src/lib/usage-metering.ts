import { db } from '@designos/db'
import { CacheService } from '@/lib/cache'

export interface UsageLimits {
  aiGenerations: number
  projects: number
  teamMembers: number
  storage: number // in MB
  customDomains: number
  apiCalls: number
}

export interface UsageStats {
  aiGenerationsUsed: number
  projectsUsed: number
  teamMembersUsed: number
  storageUsed: number // in MB
  customDomainsUsed: number
  apiCallsUsed: number
}

export class UsageMetering {
  private static readonly CACHE_TTL = 300 // 5 minutes

  static async getPlanLimits(plan: string): Promise<UsageLimits> {
    const cacheKey = `usage:limits:${plan}`
    
    // Try to get from cache first
    const cached = await CacheService.get(cacheKey)
    if (cached) {
      return cached as UsageLimits
    }

    const limits: Record<string, UsageLimits> = {
      FREE: {
        aiGenerations: 10,
        projects: 1,
        teamMembers: 1,
        storage: 100, // 100MB
        customDomains: 0,
        apiCalls: 100
      },
      PRO: {
        aiGenerations: 100,
        projects: 50,
        teamMembers: 1,
        storage: 1000, // 1GB
        customDomains: 1,
        apiCalls: 1000
      },
      TEAM: {
        aiGenerations: 500,
        projects: 200,
        teamMembers: 5,
        storage: 5000, // 5GB
        customDomains: 3,
        apiCalls: 5000
      },
      ENTERPRISE: {
        aiGenerations: -1, // Unlimited
        projects: -1,
        teamMembers: -1,
        storage: -1, // Unlimited
        customDomains: -1,
        apiCalls: -1
      }
    }

    const planLimits = limits[plan] || limits.FREE
    
    // Cache the result
    await CacheService.set(cacheKey, planLimits, { ttl: this.CACHE_TTL })
    
    return planLimits
  }

  static async getUserUsage(userId: string): Promise<UsageStats> {
    const cacheKey = `usage:stats:${userId}`
    
    // Try to get from cache first
    const cached = await CacheService.get(cacheKey)
    if (cached) {
      return cached as UsageStats
    }

    // Get current month start
    const currentMonthStart = new Date()
    currentMonthStart.setDate(1)
    currentMonthStart.setHours(0, 0, 0, 0)

    const [
      aiGenerationsCount,
      projectsCount,
      teamMembersCount,
      storageSize,
      customDomainsCount,
      apiCallsCount
    ] = await Promise.all([
      // AI generations this month
      db.aIGeneration.count({
        where: {
          userId,
          createdAt: {
            gte: currentMonthStart
          }
        }
      }),
      
      // Total projects
      db.project.count({
        where: {
          userId
        }
      }),
      
      // Team members (for organizations user owns)
      db.organizationMember.count({
        where: {
          user: {
            clerkId: userId
          },
          role: {
            not: 'OWNER'
          }
        }
      }),
      
      // Storage usage (simplified - calculate from projects)
      db.project.findMany({
        where: {
          userId
        },
        select: {
          htmlContent: true
        }
      }).then(projects => 
        projects.reduce((total, project) => total + (project.htmlContent?.length || 0), 0)
      ),
      
      // Custom domains (placeholder - would need domain tracking table)
      0, // Placeholder
      
      // API calls this month (placeholder - would need API logging table)
      0 // Placeholder
    ])

    const usage: UsageStats = {
      aiGenerationsUsed: aiGenerationsCount,
      projectsUsed: projectsCount,
      teamMembersUsed: teamMembersCount,
      storageUsed: Math.round(storageSize / 1024 / 1024), // Convert to MB
      customDomainsUsed: customDomainsCount,
      apiCallsUsed: apiCallsCount
    }

    // Cache the result
    await CacheService.set(cacheKey, usage, { ttl: this.CACHE_TTL })
    
    return usage
  }

  static async checkUsageLimit(
    userId: string, 
    resourceType: keyof UsageLimits,
    amount: number = 1
  ): Promise<{ allowed: boolean; reason?: string; usage?: UsageStats; limits?: UsageLimits }> {
    // Get user's current plan
    const user = await db.user.findUnique({
      where: { clerkId: userId },
      select: { plan: true }
    })

    if (!user) {
      return { allowed: false, reason: 'User not found' }
    }

    const [limits, usage] = await Promise.all([
      this.getPlanLimits(user.plan),
      this.getUserUsage(userId)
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
    userId: string,
    resourceType: keyof UsageLimits,
    amount: number = 1,
    metadata?: any
  ): Promise<void> {
    // Invalidate cache for this user
    await CacheService.set(`usage:stats:${userId}`, null, { ttl: 0 })

    // Update user's usage counters in database
    switch (resourceType) {
      case 'aiGenerations':
        await db.user.update({
          where: { clerkId: userId },
          data: {
            aiGenerationsUsed: {
              increment: amount
            }
          }
        })
        break
      
      // Other usage types would be handled similarly
      // For now, we'll just log them
      default:
        console.log(`Usage recorded: ${userId} - ${resourceType} +${amount}`, metadata)
    }
  }

  static async getUsageSummary(userId: string): Promise<{
    plan: string
    usage: UsageStats
    limits: UsageLimits
    percentages: Record<keyof UsageLimits, number>
    warnings: Array<{ resource: keyof UsageLimits; current: number; limit: number; percentage: number }>
  }> {
    const user = await db.user.findUnique({
      where: { clerkId: userId },
      select: { plan: true }
    })

    if (!user) {
      throw new Error('User not found')
    }

    const [usage, limits] = await Promise.all([
      this.getUserUsage(userId),
      this.getPlanLimits(user.plan)
    ])

    // Calculate percentages
    const percentages = {} as Record<keyof UsageLimits, number>
    const warnings: Array<{ resource: keyof UsageLimits; current: number; limit: number; percentage: number }> = []

    for (const key in usage) {
      const resourceKey = key as keyof UsageLimits
      const current = usage[resourceKey as keyof UsageStats] as number
      const limit = limits[resourceKey]

      if (limit === -1) {
        percentages[resourceKey] = 0
      } else {
        const percentage = Math.round((current / limit) * 100)
        percentages[resourceKey] = percentage

        // Add warnings for high usage
        if (percentage >= 80) {
          warnings.push({
            resource: resourceKey,
            current,
            limit,
            percentage
          })
        }
      }
    }

    return {
      plan: user.plan,
      usage,
      limits,
      percentages,
      warnings
    }
  }

  static async resetMonthlyUsage(userId: string): Promise<void> {
    // Reset AI generation counter at the start of the month
    await db.user.update({
      where: { clerkId: userId },
      data: {
        aiGenerationsUsed: 0
      }
    })

    // Invalidate cache
    await CacheService.set(`usage:stats:${userId}`, null, { ttl: 0 })
    // Note: CacheService doesn't have a delete method, so we set with ttl=0 to invalidate
  }

  static async getOrganizationUsage(organizationId: string): Promise<{
    usage: UsageStats
    limits: UsageLimits
    memberUsages: Array<{ userId: string; usage: UsageStats; name: string }>
  }> {
    // Get organization details
    const organization = await db.organization.findUnique({
      where: { id: organizationId },
      include: {
        members: {
          include: {
            user: true
          }
        }
      }
    })

    if (!organization) {
      throw new Error('Organization not found')
    }

    const [limits, memberUsages] = await Promise.all([
      this.getPlanLimits(organization.plan),
      Promise.all(
        organization.members.map(async (member) => {
          const usage = await this.getUserUsage(member.user.clerkId)
          return {
            userId: member.user.clerkId,
            usage,
            name: member.user.name ?? member.user.email
          }
        })
      )
    ])

    // Aggregate organization usage
    const orgUsage: UsageStats = {
      aiGenerationsUsed: memberUsages.reduce((sum, member) => sum + member.usage.aiGenerationsUsed, 0),
      projectsUsed: memberUsages.reduce((sum, member) => sum + member.usage.projectsUsed, 0),
      teamMembersUsed: memberUsages.length,
      storageUsed: memberUsages.reduce((sum, member) => sum + member.usage.storageUsed, 0),
      customDomainsUsed: memberUsages.reduce((sum, member) => sum + member.usage.customDomainsUsed, 0),
      apiCallsUsed: memberUsages.reduce((sum, member) => sum + member.usage.apiCallsUsed, 0)
    }

    return {
      usage: orgUsage,
      limits,
      memberUsages
    }
  }
}
