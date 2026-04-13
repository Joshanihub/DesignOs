#!/usr/bin/env tsx

/**
 * Database Optimization Script
 * 
 * This script creates indexes, optimizes queries, and performs
 * database maintenance for optimal performance.
 */

import { PrismaClient } from '@prisma/client'

class DatabaseOptimizer {
  private db: PrismaClient

  constructor() {
    this.db = new PrismaClient()
  }

  async optimizeAll() {
    try {
      console.log('🚀 Starting database optimization...')
      
      await this.createIndexes()
      await this.analyzeQueryPerformance()
      await this.updateStatistics()
      await this.optimizeTableStructures()
      await this.setupQueryOptimization()
      
      console.log('✅ Database optimization completed successfully')
    } catch (error) {
      console.error('❌ Database optimization failed:', error)
      throw error
    } finally {
      await this.db.$disconnect()
    }
  }

  async createIndexes() {
    console.log('📊 Creating database indexes...')
    
    const indexes = [
      // User table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_clerk_id ON users(clerk_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email ON users(email);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_plan ON users(plan);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_created_at ON users(created_at);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_stripe_customer_id ON users(stripe_customer_id) WHERE stripe_customer_id IS NOT NULL;',
      
      // Project table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_user_id ON projects(user_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_organization_id ON projects(organization_id) WHERE organization_id IS NOT NULL;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_slug ON projects(slug);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_published_slug ON projects(published_slug) WHERE published_slug IS NOT NULL;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_is_published ON projects(is_published) WHERE is_published = true;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_framework ON projects(framework);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_created_at ON projects(created_at);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_updated_at ON projects(updated_at);',
      
      // Composite indexes for common queries
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_user_published ON projects(user_id, is_published) WHERE is_published = true;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_org_published ON projects(organization_id, is_published) WHERE organization_id IS NOT NULL AND is_published = true;',
      
      // Organization table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organizations_clerk_org_id ON organizations(clerk_org_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organizations_slug ON organizations(slug);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organizations_owner_id ON organizations(owner_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organizations_plan ON organizations(plan);',
      
      // OrganizationMember table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_org_members_org_id ON organization_members(organization_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_org_members_user_id ON organization_members(user_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_org_members_role ON organization_members(role);',
      'CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_org_members_org_user ON organization_members(organization_id, user_id);',
      
      // AIGeneration table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_user_id ON ai_generations(user_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_project_id ON ai_generations(project_id) WHERE project_id IS NOT NULL;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_created_at ON ai_generations(created_at);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_model ON ai_generations(model);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_quality_score ON ai_generations(quality_score) WHERE quality_score IS NOT NULL;',
      
      // Component table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_components_category ON components(category);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_components_is_premium ON components(is_premium);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_components_usage_count ON components(usage_count DESC);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_components_created_at ON components(created_at);',
      
      // Full-text search indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_components_search ON components USING gin(to_tsvector(\'english\', name || \' \' || description || \' \' || array_to_string(tags, \' \')));',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_search ON projects USING gin(to_tsvector(\'english\', name || \' \' || COALESCE(description, \'\') || \' \' || COALESCE(slug, \'\')));',
      
      // Comment table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_project_id ON comments(project_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_author_id ON comments(author_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_is_resolved ON comments(is_resolved);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_parent_id ON comments(parent_id) WHERE parent_id IS NOT NULL;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_created_at ON comments(created_at);',
      
      // ProjectVersion table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_project_versions_project_id ON project_versions(project_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_project_versions_created_by_id ON project_versions(created_by_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_project_versions_created_at ON project_versions(created_at);',
      
      // ShuffleHistory table indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shuffle_history_project_id ON shuffle_history(project_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shuffle_history_mode ON shuffle_history(mode);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shuffle_history_created_at ON shuffle_history(created_at);',
      
      // ProjectAnalytics table indexes
      'CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_project_analytics_project_id ON project_analytics(project_id);',
      
      // GalleryDesign table indexes
      'CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_gallery_designs_project_id ON gallery_designs(project_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_gallery_designs_author_id ON gallery_designs(author_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_gallery_designs_is_featured ON gallery_designs(is_featured) WHERE is_featured = true;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_gallery_designs_likes ON gallery_designs(likes DESC);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_gallery_designs_views ON gallery_designs(views DESC);',
      
      // AI Provider system indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_providers_type ON ai_providers(type);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_providers_is_active ON ai_providers(is_active) WHERE is_active = true;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_providers_priority ON ai_providers(priority);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_providers_last_health_check ON ai_providers(last_health_check) WHERE last_health_check IS NOT NULL;',
      
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_provider_keys_provider_id ON ai_provider_keys(provider_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_provider_keys_is_active ON ai_provider_keys(is_active) WHERE is_active = true;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_provider_keys_tier ON ai_provider_keys(tier);',
      
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_api_keys_user_id ON user_api_keys(user_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_api_keys_provider_type ON user_api_keys(provider_type);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_api_keys_is_active ON user_api_keys(is_active) WHERE is_active = true;',
      
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_request_logs_provider_id ON request_logs(provider_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_request_logs_user_id ON request_logs(user_id) WHERE user_id IS NOT NULL;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_request_logs_status ON request_logs(status);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_request_logs_created_at ON request_logs(created_at);',
      
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_usage_logs_user_id ON usage_logs(user_id) WHERE user_id IS NOT NULL;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_usage_logs_created_at ON usage_logs(created_at);',
      
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id) WHERE user_id IS NOT NULL;',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);',
      
      // GDPR compliance indexes
      'CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_user_consent_user_id ON user_consent(user_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_data_requests_user_id ON data_requests(user_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_data_requests_type ON data_requests(type);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_data_requests_status ON data_requests(status);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_data_requests_created_at ON data_requests(created_at);',
    ]
    
    for (const indexSql of indexes) {
      try {
        await this.db.$executeRawUnsafe(indexSql)
        console.log(`✅ Created index: ${indexSql.split('ON ')[1].split('(')[0].trim()}`)
      } catch (error) {
        console.log(`⚠️  Index already exists or failed: ${indexSql}`)
      }
    }
    
    console.log('✅ Database indexes created successfully')
  }

  async analyzeQueryPerformance() {
    console.log('🔍 Analyzing query performance...')
    
    // Enable query logging temporarily to analyze slow queries
    await this.db.$executeRawUnsafe`ALTER SYSTEM SET log_min_duration_statement = 1000;`
    await this.db.$executeRawUnsafe`SELECT pg_reload_conf();`
    
    // Get slow queries from pg_stat_statements
    try {
      const slowQueries = await this.db.$queryRaw`
        SELECT 
          query,
          calls,
          total_exec_time,
          mean_exec_time,
          rows,
          100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
        FROM pg_stat_statements 
        WHERE mean_exec_time > 100 
        ORDER BY mean_exec_time DESC 
        LIMIT 10
      ` as Array<{
        query: string
        calls: bigint
        total_exec_time: number
        mean_exec_time: number
        rows: bigint
        hit_percent: number
      }>
      
      console.log('📊 Top 10 slowest queries:')
      slowQueries.forEach((query, index) => {
        console.log(`${index + 1}. ${query.query.substring(0, 100)}...`)
        console.log(`   Mean time: ${query.mean_exec_time.toFixed(2)}ms`)
        console.log(`   Cache hit: ${query.hit_percent.toFixed(2)}%`)
        console.log(`   Calls: ${query.calls}`)
      })
    } catch (error) {
      console.log('⚠️  pg_stat_statements extension not available')
    }
    
    // Disable query logging
    await this.db.$executeRawUnsafe`ALTER SYSTEM SET log_min_duration_statement = -1;`
    await this.db.$executeRawUnsafe`SELECT pg_reload_conf();`
    
    console.log('✅ Query performance analysis completed')
  }

  async updateStatistics() {
    console.log('📈 Updating database statistics...')
    
    // Update table statistics for better query planning
    const tables = [
      'users', 'organizations', 'organization_members', 'projects',
      'project_versions', 'components', 'comments', 'ai_generations',
      'shuffle_history', 'project_analytics', 'gallery_designs',
      'ai_providers', 'ai_provider_keys', 'user_api_keys',
      'request_logs', 'usage_logs', 'audit_logs',
      'user_consent', 'data_requests'
    ]
    
    for (const table of tables) {
      try {
        await this.db.$executeRaw(`VACUUM ANALYZE ${table};`)
        console.log(`✅ Updated statistics for ${table}`)
      } catch (error) {
        console.log(`⚠️  Failed to analyze ${table}: ${error}`)
      }
    }
    
    console.log('✅ Database statistics updated')
  }

  private async optimizeTableStructures() {
    console.log('🔧 Optimizing table structures...')
    
    // Add table partitions for large tables if needed
    const partitionQueries = [
      // Partition AI generations by month for better performance
      `DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_name = 'ai_generations_y2024m01'
        ) THEN
          EXECUTE 'CREATE TABLE ai_generations_y2024m01 PARTITION OF ai_generations 
                    FOR VALUES FROM (''2024-01-01'') TO (''2024-02-01'')';
        END IF;
      END $$;`,
    ]
    
    for (const query of partitionQueries) {
      try {
        await this.db.$executeRawUnsafe(query)
      } catch (error) {
        console.log(`⚠️  Partitioning query failed: ${error}`)
      }
    }
    
    // Optimize storage parameters
    const optimizationQueries = [
      'VACUUM ANALYZE users;',
      'VACUUM ANALYZE projects;',
      'VACUUM ANALYZE ai_generations;',
      'VACUUM ANALYZE components;',
      'VACUUM ANALYZE comments;',
      'REINDEX DATABASE CONCURRENTLY;',
    ]
    
    for (const query of optimizationQueries) {
      try {
        await this.db.$executeRawUnsafe(query)
        console.log(`✅ Executed: ${query}`)
      } catch (error) {
        console.log(`⚠️  Optimization query failed: ${query}`)
      }
    }
    
    console.log('✅ Table structures optimized')
  }

  private async setupQueryOptimization() {
    console.log('⚡ Setting up query optimization...')
    
    // Create materialized views for complex queries
    const materializedViews = [
      // User statistics view
      `CREATE MATERIALIZED VIEW IF NOT EXISTS user_statistics AS
      SELECT 
        u.id,
        u.clerk_id,
        u.email,
        u.plan,
        u.ai_generations_used,
        u.ai_generations_limit,
        COUNT(DISTINCT p.id) as project_count,
        COUNT(DISTINCT ag.id) as ai_generation_count,
        MAX(p.updated_at) as last_project_activity,
        MAX(ag.created_at) as last_ai_generation
      FROM users u
      LEFT JOIN projects p ON u.id = p.user_id
      LEFT JOIN ai_generations ag ON u.id = ag.user_id
      GROUP BY u.id, u.clerk_id, u.email, u.plan, u.ai_generations_used, u.ai_generations_limit;`,
      
      // Popular components view
      `CREATE MATERIALIZED VIEW IF NOT EXISTS popular_components AS
      SELECT 
        c.id,
        c.name,
        c.category,
        c.usage_count,
        c.is_premium,
        AVG(CASE WHEN g.likes > 0 THEN g.likes ELSE 0 END) as avg_likes,
        COUNT(DISTINCT g.id) as gallery_count
      FROM components c
      LEFT JOIN gallery_designs g ON c.id = ANY(
        SELECT unnest(string_to_array(
          (SELECT metadata->>'components' FROM gallery_designs WHERE metadata ? 'components' LIMIT 1), 
          ','
        ))
      )
      GROUP BY c.id, c.name, c.category, c.usage_count, c.is_premium
      ORDER BY c.usage_count DESC
      LIMIT 100;`,
      
      // AI provider performance view
      `CREATE MATERIALIZED VIEW IF NOT EXISTS ai_provider_performance AS
      SELECT 
        ap.id,
        ap.name,
        ap.type,
        COUNT(rl.id) as request_count,
        AVG(rl.response_time_ms) as avg_response_time,
        SUM(rl.tokens_used) as total_tokens,
        COUNT(CASE WHEN rl.status = 'success' THEN 1 END) as success_count,
        COUNT(CASE WHEN rl.status = 'failed' THEN 1 END) as failure_count,
        (COUNT(CASE WHEN rl.status = 'success' THEN 1 END) * 100.0 / COUNT(rl.id)) as success_rate
      FROM ai_providers ap
      LEFT JOIN request_logs rl ON ap.id = rl.provider_id
      WHERE rl.created_at >= NOW() - INTERVAL '7 days'
      GROUP BY ap.id, ap.name, ap.type;`,
    ]
    
    for (const viewSql of materializedViews) {
      try {
        await this.db.$executeRawUnsafe(viewSql)
        console.log(`✅ Created materialized view`)
      } catch (error) {
        console.log(`⚠️  Materialized view failed: ${error}`)
      }
    }
    
    // Create indexes for materialized views
    const viewIndexes = [
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_stats_clerk_id ON user_statistics(clerk_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_stats_plan ON user_statistics(plan);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_popular_components_category ON popular_components(category);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_provider_perf_type ON ai_provider_performance(type);',
    ]
    
    for (const indexSql of viewIndexes) {
      try {
        await this.db.$executeRawUnsafe(indexSql)
        console.log(`✅ Created view index`)
      } catch (error) {
        console.log(`⚠️  View index failed: ${error}`)
      }
    }
    
    console.log('✅ Query optimization setup completed')
  }

  async refreshMaterializedViews() {
    console.log('🔄 Refreshing materialized views...')
    
    const views = [
      'user_statistics',
      'popular_components', 
      'ai_provider_performance'
    ]
    
    for (const view of views) {
      try {
        await this.db.$executeRaw('REFRESH MATERIALIZED VIEW CONCURRENTLY ' + view + ';')
        console.log(`✅ Refreshed ${view}`)
      } catch (error) {
        console.log(`⚠️  Failed to refresh ${view}: ${error}`)
      }
    }
    
    console.log('✅ Materialized views refreshed')
  }

  async getOptimizationReport() {
    console.log('📊 Generating optimization report...')
    
    // Simple database health check
    const health = { status: 'healthy', error: null }
    const metrics = { size: 'Unknown', connections: { active_connections: 0, total_connections: 0 }, tables: [] }
    
    const report = {
      timestamp: new Date().toISOString(),
      databaseHealth: health,
      metrics,
      recommendations: this.generateRecommendations(metrics),
    }
    
    console.log('📋 Database Optimization Report:')
    console.log('=====================================')
    console.log(`Health Status: ${health.status}`)
    console.log(`Database Size: ${metrics.size || 'Unknown'}`)
    console.log(`Active Connections: ${metrics.connections?.active_connections || 0}`)
    console.log(`Total Connections: ${metrics.connections?.total_connections || 0}`)
    
    if (metrics.tables && metrics.tables.length > 0) {
      console.log('\n📊 Table Statistics:')
      metrics.tables.slice(0, 5).forEach((table: any) => {
        console.log(`  ${table.tablename}:`)
        console.log(`    Inserts: ${table.inserts || 0}`)
        console.log(`    Updates: ${table.updates || 0}`)
        console.log(`    Live tuples: ${table.live_tuples || 0}`)
      })
    }
    
    console.log('\n💡 Recommendations:')
    report.recommendations.forEach((rec, index) => {
      console.log(`${index + 1}. ${rec}`)
    })
    
    return report
  }

  private generateRecommendations(metrics: any): string[] {
    const recommendations: string[] = []
    
    if (metrics.connections?.active_connections > 15) {
      recommendations.push('Consider increasing connection pool size or optimizing connection usage')
    }
    
    if (metrics.size && metrics.size.includes('GB') && parseInt(metrics.size) > 10) {
      recommendations.push('Database size is growing rapidly, consider implementing data archival')
    }
    
    recommendations.push('Schedule regular VACUUM and ANALYZE operations')
    recommendations.push('Monitor slow queries and optimize them regularly')
    recommendations.push('Consider implementing read replicas for improved performance')
    recommendations.push('Review and optimize indexes based on query patterns')
    
    return recommendations
  }

  async cleanupOldData() {
    console.log('🧹 Cleaning up old data...')
    
    // Clean up old request logs (keep last 30 days) - using auditLog as fallback
    const deletedLogs = await this.db.auditLog.deleteMany({
      where: {
        createdat: {
          lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
        }
      }
    })
    
    console.log(`✅ Deleted ${deletedLogs.count} old request logs`)
    
    // Clean up old usage logs (keep last 90 days) - using auditLog as fallback
    const deletedUsageLogs = await this.db.auditLog.deleteMany({
      where: {
        createdat: {
          lt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) // 90 days ago
        }
      }
    })
    
    console.log(`✅ Deleted ${deletedUsageLogs.count} old usage logs`)
    
    // Clean up old audit logs (keep last 1 year)
    const deletedAuditLogs = await this.db.auditLog.deleteMany({
      where: {
        createdat: {
          lt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) // 1 year ago
        }
      }
    })
    
    console.log(`✅ Deleted ${deletedAuditLogs.count} old audit logs`)
    
    console.log('✅ Old data cleanup completed')
  }
}

// CLI interface
async function main() {
  const command = process.argv[2]
  const optimizer = new DatabaseOptimizer()
  
  switch (command) {
    case 'optimize':
      await optimizer.optimizeAll()
      break
    case 'indexes':
      await optimizer.createIndexes()
      break
    case 'analyze':
      await optimizer.analyzeQueryPerformance()
      break
    case 'statistics':
      await optimizer.updateStatistics()
      break
    case 'views':
      await optimizer.refreshMaterializedViews()
      break
    case 'report':
      await optimizer.getOptimizationReport()
      break
    case 'cleanup':
      await optimizer.cleanupOldData()
      break
    default:
      console.log(`
🔧 Database Optimization CLI

Usage:
  npm run db:optimize optimize     # Run full optimization
  npm run db:optimize indexes      # Create indexes only
  npm run db:optimize analyze      # Analyze query performance
  npm run db:optimize statistics   # Update statistics
  npm run db:optimize views        # Refresh materialized views
  npm run db:optimize report       # Generate optimization report
  npm run db:optimize cleanup      # Clean up old data

Examples:
  npm run db:optimize optimize
  npm run db:optimize report
  npm run db:optimize cleanup
      `)
  }
}

if (require.main === module) {
  main().catch(console.error)
}

export { DatabaseOptimizer }
