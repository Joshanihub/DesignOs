import { NextRequest, NextResponse } from 'next/server'
import { checkDatabaseHealth, getDatabaseMetrics } from '@designos/db'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'

interface HealthCheckResult {
  status: 'healthy' | 'unhealthy' | 'degraded'
  timestamp: string
  uptime: number
  version: string
  environment: string
  checks: {
    database: DatabaseHealthCheck
    memory: MemoryHealthCheck
    disk: DiskHealthCheck
    external: ExternalServiceHealthCheck[]
  }
  metrics: {
    responseTime: number
    memoryUsage: MemoryMetrics
    activeConnections: number
    errorRate: number
  }
}

interface DatabaseHealthCheck {
  status: 'healthy' | 'unhealthy'
  responseTime: number
  connections: {
    active: number
    idle: number
    total: number
  }
  size?: string
  error?: string
}

interface MemoryHealthCheck {
  status: 'healthy' | 'warning' | 'critical'
  usage: {
    total: number
    used: number
    free: number
    percentage: number
  }
  heap: {
    total: number
    used: number
    limit: number
    percentage: number
  }
}

interface DiskHealthCheck {
  status: 'healthy' | 'warning' | 'critical'
  usage: {
    total: number
    used: number
    free: number
    percentage: number
  }
}

interface ExternalServiceHealthCheck {
  name: string
  status: 'healthy' | 'unhealthy'
  responseTime: number
  error?: string
}

interface MemoryMetrics {
  rss: number
  heapTotal: number
  heapUsed: number
  external: number
  arrayBuffers: number
}

// Health check thresholds
const THRESHOLDS = {
  memory: {
    warning: 70, // 70%
    critical: 90, // 90%
  },
  disk: {
    warning: 80, // 80%
    critical: 95, // 95%
  },
  responseTime: {
    warning: 1000, // 1 second
    critical: 3000, // 3 seconds
  },
  errorRate: {
    warning: 5, // 5%
    critical: 10, // 10%
  }
}

// Global error tracking for health checks
let errorCount = 0
let totalRequests = 0
let startTime = Date.now()

function getUptime(): number {
  return Date.now() - startTime
}

function getMemoryUsage(): MemoryHealthCheck {
  const memUsage = process.memoryUsage()
  const totalMemory = memUsage.rss
  const heapTotal = memUsage.heapTotal
  const heapUsed = memUsage.heapUsed
  
  // Calculate memory percentages
  const memoryPercentage = (totalMemory / (1024 * 1024 * 1024)) / 16 * 100 // Assuming 16GB max
  const heapPercentage = (heapUsed / heapTotal) * 100
  
  let status: 'healthy' | 'warning' | 'critical' = 'healthy'
  if (memoryPercentage >= THRESHOLDS.memory.critical || heapPercentage >= THRESHOLDS.memory.critical) {
    status = 'critical'
  } else if (memoryPercentage >= THRESHOLDS.memory.warning || heapPercentage >= THRESHOLDS.memory.warning) {
    status = 'warning'
  }
  
  return {
    status,
    usage: {
      total: totalMemory,
      used: totalMemory,
      free: 0, // Node.js doesn't provide free memory directly
      percentage: memoryPercentage,
    },
    heap: {
      total: heapTotal,
      used: heapUsed,
      limit: heapTotal,
      percentage: heapPercentage,
    }
  }
}

async function getDiskUsage(): Promise<DiskHealthCheck> {
  try {
    // In a real implementation, you'd use a library like 'diskusage'
    // For now, we'll simulate disk usage
    const totalDisk = 100 * 1024 * 1024 * 1024 // 100GB
    const usedDisk = 45 * 1024 * 1024 * 1024 // 45GB
    const freeDisk = totalDisk - usedDisk
    const usagePercentage = (usedDisk / totalDisk) * 100
    
    let status: 'healthy' | 'warning' | 'critical' = 'healthy'
    if (usagePercentage >= THRESHOLDS.disk.critical) {
      status = 'critical'
    } else if (usagePercentage >= THRESHOLDS.disk.warning) {
      status = 'warning'
    }
    
    return {
      status,
      usage: {
        total: totalDisk,
        used: usedDisk,
        free: freeDisk,
        percentage: usagePercentage,
      }
    }
  } catch (error) {
    return {
      status: 'critical',
      usage: {
        total: 0,
        used: 0,
        free: 0,
        percentage: 0,
      }
    }
  }
}

async function checkExternalServices(): Promise<ExternalServiceHealthCheck[]> {
  const services = [
    {
      name: 'Clerk Auth',
      url: 'https://api.clerk.dev/v1/health',
    },
    {
      name: 'Stripe API',
      url: 'https://api.stripe.com/v1',
    },
    {
      name: 'Anthropic API',
      url: 'https://api.anthropic.com/v1',
    }
  ]
  
  const results: ExternalServiceHealthCheck[] = []
  
  for (const service of services) {
    try {
      const startTime = Date.now()
      const response = await fetch(service.url, {
        method: 'HEAD',
        signal: AbortSignal.timeout(5000), // 5 second timeout
      })
      const responseTime = Date.now() - startTime
      
      results.push({
        name: service.name,
        status: response.ok ? 'healthy' : 'unhealthy',
        responseTime,
      })
    } catch (error) {
      results.push({
        name: service.name,
        status: 'unhealthy',
        responseTime: 5000, // Timeout
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }
  
  return results
}

async function checkDatabase(): Promise<DatabaseHealthCheck> {
  const startTime = Date.now()
  
  try {
    const health = await checkDatabaseHealth()
    const responseTime = Date.now() - startTime
    
    if (health.status === 'healthy') {
      const metrics = await getDatabaseMetrics()
      
      return {
        status: 'healthy',
        responseTime,
        connections: {
          active: Number(metrics.connections?.active_connections || 0),
          idle: Number(metrics.connections?.idle_connections || 0),
          total: Number(metrics.connections?.total_connections || 0),
        },
        size: metrics.size,
      }
    } else {
      return {
        status: 'unhealthy',
        responseTime,
        connections: { active: 0, idle: 0, total: 0 },
        error: health.error,
      }
    }
  } catch (error) {
    return {
      status: 'unhealthy',
      responseTime: Date.now() - startTime,
      connections: { active: 0, idle: 0, total: 0 },
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

function calculateOverallStatus(
  dbHealth: DatabaseHealthCheck,
  memHealth: MemoryHealthCheck,
  diskHealth: DiskHealthCheck,
  externalServices: ExternalServiceHealthCheck[]
): 'healthy' | 'unhealthy' | 'degraded' {
  // If any critical failures, mark as unhealthy
  if (
    dbHealth.status === 'unhealthy' ||
    memHealth.status === 'critical' ||
    diskHealth.status === 'critical'
  ) {
    return 'unhealthy'
  }
  
  // If any warnings or external service issues, mark as degraded
  if (
    memHealth.status === 'warning' ||
    diskHealth.status === 'warning' ||
    externalServices.some(service => service.status === 'unhealthy')
  ) {
    return 'degraded'
  }
  
  return 'healthy'
}

export async function GET(request: NextRequest) {
  const startTime = Date.now()
  totalRequests++
  
  try {
    const headersList = await headers()
    const isDetailed = headersList.get('detailed') === 'true'
    
    // Run health checks in parallel for better performance
    const [dbHealth, memHealth, diskHealth, externalServices] = await Promise.all([
      checkDatabase(),
      Promise.resolve(getMemoryUsage()),
      getDiskUsage(),
      checkExternalServices(),
    ])
    
    const overallStatus = calculateOverallStatus(dbHealth, memHealth, diskHealth, externalServices)
    const responseTime = Date.now() - startTime
    
    const healthCheck: HealthCheckResult = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: getUptime(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      checks: {
        database: dbHealth,
        memory: memHealth,
        disk: diskHealth,
        external: externalServices,
      },
      metrics: {
        responseTime,
        memoryUsage: process.memoryUsage(),
        activeConnections: dbHealth.connections.total,
        errorRate: totalRequests > 0 ? (errorCount / totalRequests) * 100 : 0,
      }
    }
    
    // Return appropriate status code based on health
    const statusCode = overallStatus === 'healthy' ? 200 : overallStatus === 'degraded' ? 200 : 503
    
    const response = NextResponse.json(healthCheck, { status: statusCode })
    
    // Add health check headers
    response.headers.set('X-Health-Status', overallStatus)
    response.headers.set('X-Response-Time', responseTime.toString())
    response.headers.set('X-Uptime', getUptime().toString())
    
    return response
  } catch (error) {
    errorCount++
    console.error('Health check failed:', error)
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 503 })
  }
}

// Simple health check endpoint (for load balancers)
export async function HEAD(request: NextRequest) {
  try {
    // Quick database check
    const dbHealth = await checkDatabaseHealth()
    
    if (dbHealth.status === 'healthy') {
      return new NextResponse(null, { status: 200 })
    } else {
      return new NextResponse(null, { status: 503 })
    }
  } catch (error) {
    return new NextResponse(null, { status: 503 })
  }
}

// Readiness probe endpoint
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { checks } = body
    
    // Allow specifying which checks to run
    if (checks && Array.isArray(checks)) {
      const results: any = {}
      
      for (const check of checks) {
        switch (check) {
          case 'database':
            results.database = await checkDatabase()
            break
          case 'memory':
            results.memory = getMemoryUsage()
            break
          case 'disk':
            results.disk = await getDiskUsage()
            break
          case 'external':
            results.external = await checkExternalServices()
            break
          default:
            results[check] = { status: 'unknown', error: 'Unknown check type' }
        }
      }
      
      return NextResponse.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        checks: results,
      })
    }
    
    // Default to full health check
    return await GET(request)
  } catch (error) {
    return NextResponse.json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 503 })
  }
}

// Liveness probe endpoint
export async function PUT(request: NextRequest) {
  try {
    // Basic liveness check - is the process responsive?
    const startTime = Date.now()
    
    // Simulate some work to ensure the process is responsive
    await new Promise(resolve => setTimeout(resolve, 10))
    
    const responseTime = Date.now() - startTime
    
    return NextResponse.json({
      status: 'alive',
      timestamp: new Date().toISOString(),
      responseTime,
      uptime: getUptime(),
    })
  } catch (error) {
    return NextResponse.json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 503 })
  }
}
