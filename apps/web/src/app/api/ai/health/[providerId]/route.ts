import { NextRequest, NextResponse } from 'next/server'
import { prisma as db } from '@/lib/prisma'

// GET /api/ai/health - Get all provider health status
export async function GET() {
  try {
    const providers = await (db as any).aIProvider.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        type: true,
        healthStatus: true,
        lastHealthCheck: true
      }
    })

    const healthStatus = providers.map((provider: { id: string; name: string; type: string; healthStatus: any; lastHealthCheck: Date }) => ({
      id: provider.id,
      name: provider.name,
      type: provider.type,
      status: provider.healthStatus.status,
      lastSuccess: provider.healthStatus.lastSuccess,
      lastFailure: provider.healthStatus.lastFailure,
      consecutiveFailures: provider.healthStatus.consecutiveFailures,
      averageResponseTime: provider.healthStatus.averageResponseTime,
      errorRate: provider.healthStatus.errorRate,
      lastHealthCheck: provider.lastHealthCheck
    }))

    return NextResponse.json({
      status: 'healthy',
      providers: healthStatus,
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    console.error('Failed to get health status:', error)
    return NextResponse.json(
      { error: 'Failed to get health status' },
      { status: 500 }
    )
  }
}

// POST /api/ai/health/[providerId] - Check specific provider
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ providerId: string }> }
) {
  const { providerId } = await params
  try {
    const provider = await (db as any).aIProvider.findUnique({
      where: { id: providerId },
      include: {
        keys: {
          where: { isActive: true },
          orderBy: { tier: 'asc' }
        }
      }
    })

    if (!provider) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 })
    }

    // Test the provider with its first available key
    const testResult = await testProvider(provider)

    // Update provider health status
    await (db as any).aIProvider.update({
      where: { id: providerId },
      data: {
        healthStatus: {
          status: testResult.success ? 'healthy' : 'failed',
          lastSuccess: testResult.success ? new Date() : provider.healthStatus.lastSuccess,
          lastFailure: testResult.success ? undefined : new Date(),
          consecutiveFailures: testResult.success ? 0 : provider.healthStatus.consecutiveFailures + 1,
          averageResponseTime: testResult.responseTime || provider.healthStatus.averageResponseTime,
          errorRate: testResult.success ? 0 : provider.healthStatus.errorRate + 0.1
        },
        lastHealthCheck: new Date()
      }
    })

    return NextResponse.json({
      providerId,
      success: testResult.success,
      responseTime: testResult.responseTime,
      error: testResult.error,
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    console.error('Failed to check provider health:', error)
    return NextResponse.json(
      { error: 'Failed to check provider health' },
      { status: 500 }
    )
  }
}

async function testProvider(provider: any): Promise<{
  success: boolean
  responseTime?: number
  error?: string
}> {
  const startTime = Date.now()

  try {
    // Use the first available key for testing
    const key = provider.keys[0]
    if (!key) {
      return {
        success: false,
        error: 'No API keys available'
      }
    }

    let testResult = false
    switch (provider.type) {
      case 'anthropic':
        testResult = await testAnthropicProvider(key.encryptedKey)
        break
      case 'openai':
        testResult = await testOpenAIProvider(key.encryptedKey)
        break
      case 'google':
        testResult = await testGoogleProvider(key.encryptedKey)
        break
      default:
        return {
          success: false,
          error: 'Unsupported provider type'
        }
    }

    return {
      success: testResult,
      responseTime: Date.now() - startTime
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Unknown error',
      responseTime: Date.now() - startTime
    }
  }
}

async function testAnthropicProvider(encryptedKey: string): Promise<boolean> {
  // In a real implementation, you would decrypt the key first
  // For now, we'll just simulate the test
  return Math.random() > 0.3 // 70% success rate for demo
}

async function testOpenAIProvider(encryptedKey: string): Promise<boolean> {
  return Math.random() > 0.2 // 80% success rate for demo
}

async function testGoogleProvider(encryptedKey: string): Promise<boolean> {
  return Math.random() > 0.25 // 75% success rate for demo
}
