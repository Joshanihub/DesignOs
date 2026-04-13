import { db } from '@designos/db'
import { NextRequest } from 'next/server'

type ConsentPayload = {
  analytics: boolean
  marketing: boolean
  functional: boolean
  cookies: boolean
}

async function resolveUserId(userIdOrExternalId: string): Promise<string> {
  const user = await db.user.findFirst({
    where: {
      OR: [{ uuid: userIdOrExternalId }],
    },
    select: { uuid: true },
  })

  if (!user) {
    throw new Error('User not found')
  }

  return user.uuid
}

export class GDPRCompliance {
  static async hasConsent(userIdOrExternalId: string): Promise<boolean> {
    const userId = await resolveUserId(userIdOrExternalId)
    const consent = await db.userConsent.findUnique({
      where: { userId },
      select: { consented: true },
    })

    return consent?.consented === true
  }

  static async recordConsent(
    userIdOrExternalId: string,
    consentData: ConsentPayload,
    request: NextRequest
  ): Promise<void> {
    const userId = await resolveUserId(userIdOrExternalId)

    await db.userConsent.upsert({
      where: { userId },
      update: {
        ...consentData,
        consented: true,
        consentedAt: new Date(),
        withdrawnAt: null,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
      create: {
        userId,
        ...consentData,
        consented: true,
        consentedAt: new Date(),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    })
  }

  static async withdrawConsent(userIdOrExternalId: string): Promise<void> {
    const userId = await resolveUserId(userIdOrExternalId)

    await db.userConsent.updateMany({
      where: { userId },
      data: {
        consented: false,
        withdrawnAt: new Date(),
      },
    })
  }

  static async exportUserData(userIdOrExternalId: string) {
    const userId = await resolveUserId(userIdOrExternalId)

    const [user, projects, comments, aiGenerations, auditLogs, dataRequests, consent] = await Promise.all([
      db.user.findUnique({
        where: { uuid: userId },
        select: {
          uuid: true,
          email: true,
          name: true,
          avatar: true,
          plan: true,
          aiGenerationsUsed: true,
          aiGenerationsLimit: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      db.project.findMany({
        where: { userId },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          framework: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      db.comment.findMany({
        where: { authorId: userId },
        select: {
          id: true,
          projectId: true,
          elementId: true,
          content: true,
          isResolved: true,
          parentId: true,
          createdAt: true,
        },
      }),
      db.aIGeneration.findMany({
        where: { userId },
        select: {
          id: true,
          projectId: true,
          prompt: true,
          enrichedPrompt: true,
          model: true,
          tokensInput: true,
          tokensOutput: true,
          generationMs: true,
          qualityScore: true,
          retryCount: true,
          rating: true,
          createdAt: true,
        },
      }),
      db.auditLog.findMany({
        where: { userId },
        select: {
          id: true,
          action: true,
          resourceType: true,
          resourceId: true,
          details: true,
          createdAt: true,
        },
      }),
      db.dataRequest.findMany({
        where: { userId },
        select: {
          id: true,
          type: true,
          status: true,
          requestedAt: true,
          processedAt: true,
          completedAt: true,
        },
      }),
      db.userConsent.findUnique({
        where: { userId },
      }),
    ])

    return {
      user,
      consent,
      projects,
      comments,
      aiGenerations,
      auditLogs,
      dataRequests,
      exportedAt: new Date().toISOString(),
    }
  }

  static async deleteUserData(userIdOrExternalId: string): Promise<void> {
    const userId = await resolveUserId(userIdOrExternalId)

    await db.$transaction(async (tx: any) => {
      await tx.comment.deleteMany({ where: { authorId: userId } })
      await tx.aIGeneration.deleteMany({ where: { userId } })
      await tx.project.deleteMany({ where: { userId } })
      await tx.auditLog.deleteMany({ where: { userId } })
      await tx.userConsent.deleteMany({ where: { userId } })
      await tx.dataRequest.deleteMany({ where: { userId } })
      await tx.user.delete({ where: { uuid: userId } })
    })
  }

  static getDataRetentionPolicy(): Record<string, number> {
    return {
      userProfiles: 365,
      analytics: 180,
      aiGenerations: 365,
      auditLogs: 2555,
      comments: 365,
      projects: 365,
    }
  }

  static async cleanupOldData(): Promise<void> {
    const auditCutoff = new Date(Date.now() - this.getDataRetentionPolicy().auditLogs * 24 * 60 * 60 * 1000)

    await db.auditLog.deleteMany({
        where: {
          createdAt: { lt: auditCutoff },
          userId: { not: null },
        },
    })
  }

  static async generateComplianceReport() {
    const [totalUsers, usersWithConsent, activeUsers, dataRequests] = await Promise.all([
      db.user.count(),
      db.userConsent.count({ where: { consented: true } }),
      db.user.count({
        where: {
          updatedAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      db.dataRequest.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),
    ])

    return {
      totalUsers,
      usersWithConsent,
      consentRate: totalUsers > 0 ? (usersWithConsent / totalUsers) * 100 : 0,
      activeUsers,
      dataRequests,
      generatedAt: new Date().toISOString(),
      retentionPolicy: this.getDataRetentionPolicy(),
    }
  }
}

export class DataRequestManager {
  static async createExportRequest(userIdOrExternalId: string): Promise<string> {
    const userId = await resolveUserId(userIdOrExternalId)
    const request = await db.dataRequest.create({
      data: {
        userId,
        type: 'EXPORT',
        status: 'PENDING',
        requestedAt: new Date(),
      },
      select: { id: true },
    })

    return request.id
  }

  static async createDeletionRequest(userIdOrExternalId: string): Promise<string> {
    const userId = await resolveUserId(userIdOrExternalId)
    const request = await db.dataRequest.create({
      data: {
        userId,
        type: 'DELETION',
        status: 'PENDING',
        requestedAt: new Date(),
      },
      select: { id: true },
    })

    return request.id
  }

  static async processRequest(requestId: string): Promise<void> {
    const request = await db.dataRequest.findUnique({ where: { id: requestId } })

    if (!request) {
      throw new Error('Request not found')
    }

    await db.dataRequest.update({
      where: { id: requestId },
      data: {
        status: 'PROCESSING',
        processedAt: new Date(),
      },
    })

    try {
      if (request.type === 'EXPORT') {
        const payload = await GDPRCompliance.exportUserData(request.userId)
        await db.dataRequest.update({
          where: { id: requestId },
          data: {
            status: 'COMPLETED',
            result: JSON.stringify(payload),
            completedAt: new Date(),
          },
        })
        return
      }

      await GDPRCompliance.deleteUserData(request.userId)
      await db.dataRequest.update({
        where: { id: requestId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      })
    } catch (error) {
      await db.dataRequest.update({
        where: { id: requestId },
        data: {
          status: 'FAILED',
          error: error instanceof Error ? error.message : 'Unknown error',
          completedAt: new Date(),
        },
      })
      throw error
    }
  }

  static async getRequestStatus(requestId: string) {
    const request = await db.dataRequest.findUnique({ where: { id: requestId } })

    if (!request) {
      throw new Error('Request not found')
    }

    return request
  }
}
