/**
 * DATABASE CLI COMMANDS
 * 
 * Command-line interface for database operations including migrations,
 * optimization, and maintenance tasks.
 */

import { Command } from 'commander'
import { 
  getDatabaseHealth, 
  optimizeDatabase, 
  getSlowQueries, 
  getErrorQueries,
  initializeDatabase 
} from './database-performance'
import { migrations, migrationCLI } from './migrations'

// CLI program setup
const program = new Command()

// Database health command
program
  .command('health')
  .description('Check database health and metrics')
  .option('-v, --verbose', 'Show detailed health information')
  .action(async (options) => {
    try {
      console.log('🏥 Checking database health...')
      
      const health = await getDatabaseHealth()
      
      console.log('\n📊 Database Health Status:')
      console.log(`Status: ${health.healthy ? '✅ Healthy' : '❌ Unhealthy'}`)
      console.log(`Timestamp: ${health.timestamp}`)
      
      if (options.verbose) {
        console.log('\n📈 Metrics:')
        console.log(`- Connection Count: ${health.metrics.connectionCount}`)
        console.log(`- Active Connections: ${health.metrics.activeConnections}`)
        console.log(`- Idle Connections: ${health.metrics.idleConnections}`)
        console.log(`- Total Queries: ${health.metrics.totalQueries}`)
        console.log(`- Slow Queries: ${health.metrics.slowQueries}`)
        console.log(`- Average Query Time: ${health.metrics.averageQueryTime}ms`)
        console.log(`- Errors: ${health.metrics.errors}`)
        console.log(`- Uptime: ${health.metrics.uptime}s`)
      }
      
      process.exit(health.healthy ? 0 : 1)
    } catch (error) {
      console.error('❌ Health check failed:', error)
      process.exit(1)
    }
  })

// Optimize database command
program
  .command('optimize')
  .description('Optimize database performance')
  .option('-f, --force', 'Force optimization without confirmation')
  .action(async (options) => {
    try {
      if (!options.force) {
        console.log('⚠️ This will optimize the database and may take some time.')
        console.log('Continue? (y/N)')
        
        const answer = await new Promise<string>((resolve) => {
          process.stdin.once('data', (data) => {
            resolve(data.toString().trim().toLowerCase())
          })
        })
        
        if (answer !== 'y' && answer !== 'yes') {
          console.log('❌ Optimization cancelled')
          return
        }
      }
      
      console.log('🔧 Optimizing database...')
      await optimizeDatabase()
      console.log('✅ Database optimization completed')
    } catch (error) {
      console.error('❌ Optimization failed:', error)
      process.exit(1)
    }
  })

// Slow queries command
program
  .command('slow-queries')
  .description('Show slow queries')
  .option('-n, --limit <number>', 'Number of queries to show', '10')
  .action(async (options) => {
    try {
      console.log('🐌 Getting slow queries...')
      
      const slowQueries = await getSlowQueries(parseInt(options.limit))
      
      if (slowQueries.length === 0) {
        console.log('✅ No slow queries found')
        return
      }
      
      console.log(`\n🐌 Top ${slowQueries.length} Slow Queries:`)
      slowQueries.forEach((query, index) => {
        console.log(`\n${index + 1}. Duration: ${query.duration}ms`)
        console.log(`   Query: ${query.query}`)
        console.log(`   Time: ${query.timestamp}`)
      })
    } catch (error) {
      console.error('❌ Failed to get slow queries:', error)
      process.exit(1)
    }
  })

// Error queries command
program
  .command('error-queries')
  .description('Show recent query errors')
  .option('-n, --limit <number>', 'Number of errors to show', '10')
  .action(async (options) => {
    try {
      console.log('❌ Getting query errors...')
      
      const errorQueries = await getErrorQueries(parseInt(options.limit))
      
      if (errorQueries.length === 0) {
        console.log('✅ No query errors found')
        return
      }
      
      console.log(`\n❌ Recent ${errorQueries.length} Query Errors:`)
      errorQueries.forEach((query, index) => {
        console.log(`\n${index + 1}. Error: ${query.error}`)
        console.log(`   Query: ${query.query}`)
        console.log(`   Time: ${query.timestamp}`)
      })
    } catch (error) {
      console.error('❌ Failed to get error queries:', error)
      process.exit(1)
    }
  })

// Initialize database command
program
  .command('init')
  .description('Initialize database connection')
  .action(async () => {
    try {
      console.log('🔌 Initializing database...')
      await initializeDatabase()
      console.log('✅ Database initialized successfully')
    } catch (error) {
      console.error('❌ Database initialization failed:', error)
      process.exit(1)
    }
  })

// Migration commands
program
  .command('migrate')
  .description('Run database migrations')
  .action(async () => {
    try {
      await migrationCLI.runCommand('migrate')
    } catch (error) {
      console.error('❌ Migration failed:', error)
      process.exit(1)
    }
  })

program
  .command('rollback')
  .description('Rollback last migration')
  .action(async () => {
    try {
      await migrationCLI.runCommand('rollback')
    } catch (error) {
      console.error('❌ Rollback failed:', error)
      process.exit(1)
    }
  })

program
  .command('migration-status')
  .description('Show migration status')
  .action(async () => {
    try {
      await migrationCLI.runCommand('status')
    } catch (error) {
      console.error('❌ Status check failed:', error)
      process.exit(1)
    }
  })

program
  .command('create-migration <name>')
  .description('Create new migration')
  .action(async (name) => {
    try {
      await migrationCLI.runCommand('create', name)
    } catch (error) {
      console.error('❌ Migration creation failed:', error)
      process.exit(1)
    }
  })

program
  .command('seed')
  .description('Seed database with initial data')
  .argument('[environment]', 'Environment (development|production)', 'development')
  .action(async (environment) => {
    try {
      await migrationCLI.runCommand('seed', environment)
    } catch (error) {
      console.error('❌ Seeding failed:', error)
      process.exit(1)
    }
  })

// Database reset command (development only)
program
  .command('reset')
  .description('Reset database (development only)')
  .option('-f, --force', 'Force reset without confirmation')
  .action(async (options) => {
    if (process.env.NODE_ENV === 'production') {
      console.error('❌ Database reset is not allowed in production')
      process.exit(1)
    }
    
    try {
      if (!options.force) {
        console.log('⚠️ This will completely reset the database.')
        console.log('All data will be lost!')
        console.log('Continue? (type "RESET" to confirm)')
        
        const answer = await new Promise<string>((resolve) => {
          process.stdin.once('data', (data) => {
            resolve(data.toString().trim())
          })
        })
        
        if (answer !== 'RESET') {
          console.log('❌ Reset cancelled')
          return
        }
      }
      
      await migrationCLI.runCommand('reset')
      console.log('✅ Database reset completed')
    } catch (error) {
      console.error('❌ Reset failed:', error)
      process.exit(1)
    }
  })

// Performance report command
program
  .command('report')
  .description('Generate performance report')
  .option('-o, --output <file>', 'Output file for report')
  .action(async (options) => {
    try {
      console.log('📊 Generating performance report...')
      
      const health = await getDatabaseHealth()
      const slowQueries = await getSlowQueries(20)
      const errorQueries = await getErrorQueries(10)
      
      const report = {
        timestamp: new Date().toISOString(),
        health: {
          status: health.healthy ? 'healthy' : 'unhealthy',
          metrics: health.metrics
        },
        performance: {
          slowQueries: slowQueries.map(q => ({
            duration: q.duration,
            query: q.query,
            timestamp: q.timestamp
          })),
          errorQueries: errorQueries.map(q => ({
            error: q.error,
            query: q.query,
            timestamp: q.timestamp
          }))
        },
        recommendations: generateRecommendations(health, slowQueries, errorQueries)
      }
      
      const reportJson = JSON.stringify(report, null, 2)
      
      if (options.output) {
        const fs = require('fs')
        fs.writeFileSync(options.output, reportJson)
        console.log(`✅ Report saved to ${options.output}`)
      } else {
        console.log('\n📊 Performance Report:')
        console.log(reportJson)
      }
    } catch (error) {
      console.error('❌ Report generation failed:', error)
      process.exit(1)
    }
  })

// Generate recommendations based on metrics
function generateRecommendations(health: any, slowQueries: any[], errorQueries: any[]): string[] {
  const recommendations: string[] = []
  
  // Health recommendations
  if (!health.healthy) {
    recommendations.push('🔴 Database is unhealthy - check connection and configuration')
  }
  
  // Performance recommendations
  if (health.metrics.slowQueries > 10) {
    recommendations.push('⚠️ High number of slow queries - consider adding indexes')
  }
  
  if (health.metrics.averageQueryTime > 1000) {
    recommendations.push('⚠️ High average query time - optimize queries and add indexes')
  }
  
  if (health.metrics.errors > 5) {
    recommendations.push('🔴 High error rate - check application logic and database constraints')
  }
  
  // Connection recommendations
  if (health.metrics.activeConnections > 15) {
    recommendations.push('⚠️ High number of active connections - consider connection pooling')
  }
  
  // Slow query recommendations
  const verySlowQueries = slowQueries.filter(q => q.duration > 5000)
  if (verySlowQueries.length > 0) {
    recommendations.push('🔴 Very slow queries detected (>5s) - immediate optimization required')
  }
  
  // Error recommendations
  if (errorQueries.length > 0) {
    recommendations.push('⚠️ Query errors detected - review error logs and fix errors')
  }
  
  if (recommendations.length === 0) {
    recommendations.push('✅ Database performance looks good!')
  }
  
  return recommendations
}

// Export for programmatic use
export { program as dbCLI }

// Run CLI if called directly
if (require.main === module) {
  program.parse()
}
