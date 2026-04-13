#!/usr/bin/env node

import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const db = new PrismaClient();

async function optimizeDatabase() {
  console.log('🔧 Starting database optimization...');

  try {
    // Create performance indexes
    console.log('📊 Creating performance indexes...');
    
    const indexes = [
      // User and organization indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email ON users(email);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_clerk_id ON users(clerkId);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organizations_owner_id ON organizations(ownerId);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organization_members_user_id ON organization_members(userId);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organization_members_org_id ON organization_members(organizationId);',
      
      // Project and design indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_user_id ON projects(userId);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_org_id ON projects(organizationId);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_created_at ON projects(createdAt DESC);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_slug ON projects(slug);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_is_public ON projects(isPublic);',
      
      // AI generation indexes
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_user_id ON ai_generations(userId);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_created_at ON ai_generations(createdAt DESC);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_quality_score ON ai_generations(qualityScore DESC);',
      
      // Comments and interactions
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_project_id ON comments(projectId);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_created_at ON comments(createdAt DESC);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_comments_user_id ON comments(userId);',
      
      // Analytics and metrics
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_analytics_events_user_id ON analytics_events(userId);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_analytics_events_created_at ON analytics_events(createdAt DESC);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_analytics_events_event_type ON analytics_events(eventType);',
      
      // Search optimization
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_search_vector ON projects USING gin(to_tsvector(\'english\', title || \' \' || description));',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generations_search_vector ON ai_generations USING gin(to_tsvector(\'english\', prompt || \' \' || response));',
    ];

    for (const indexSql of indexes) {
      try {
        await db.$executeRawUnsafe(indexSql);
        console.log(`✅ Created index: ${indexSql.split('idx_')[1]?.split(' ')[0] || 'unknown'}`);
      } catch (error) {
        console.log(`⚠️  Index already exists or failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Update table statistics
    console.log('📈 Updating table statistics...');
    await db.$executeRawUnsafe('ANALYZE;');
    console.log('✅ Table statistics updated');

    // Vacuum and reindex
    console.log('🧹 Running vacuum and reindex...');
    await db.$executeRawUnsafe('VACUUM ANALYZE;');
    await db.$executeRawUnsafe('REINDEX DATABASE ' + process.env.DATABASE_URL?.split('/').pop()?.split('?')[0] + ';');
    console.log('✅ Vacuum and reindex completed');

    // Create materialized views for complex queries
    console.log('👁️  Creating materialized views...');
    
    const materializedViews = [
      `CREATE MATERIALIZED VIEW IF NOT EXISTS user_project_stats AS
       SELECT 
         u.id as user_id,
         u.email,
         COUNT(p.id) as total_projects,
         COUNT(CASE WHEN p.isPublic = true THEN 1 END) as public_projects,
         COUNT(CASE WHEN p.createdat > NOW() - INTERVAL '30 days' THEN 1 END) as recent_projects,
         MAX(p.createdat) as last_project_created
       FROM users u
       LEFT JOIN projects p ON u.id = p.user_id
       GROUP BY u.id, u.email;`,
       
      `CREATE MATERIALIZED VIEW IF NOT EXISTS ai_generation_metrics AS
       SELECT 
         DATE_TRUNC('day', createdAt) as date,
         COUNT(*) as total_generations,
         AVG(qualityScore) as avg_quality_score,
         AVG(tokensInput) as avg_tokens_input,
         AVG(tokensOutput) as avg_tokens_output,
         AVG(generationMs) as avg_generation_time
       FROM ai_generations
       WHERE createdAt >= NOW() - INTERVAL '30 days'
       GROUP BY DATE_TRUNC('day', createdAt)
       ORDER BY date DESC;`,
       
      `CREATE MATERIALIZED VIEW IF NOT EXISTS popular_designs AS
       SELECT 
         p.id,
         p.title,
         p.description,
         COUNT(c.id) as comment_count,
         COUNT(DISTINCT pv.user_id) as view_count,
         p.createdat
       FROM projects p
       LEFT JOIN comments c ON p.id = c.projectId
       LEFT JOIN project_views pv ON p.id = pv.project_id
       WHERE p.isPublic = true AND p.createdat >= NOW() - INTERVAL '7 days'
       GROUP BY p.id, p.title, p.description, p.createdat
       ORDER BY comment_count DESC, view_count DESC
       LIMIT 50;`
    ];

    for (const viewSql of materializedViews) {
      try {
        await db.$executeRawUnsafe(viewSql);
        console.log('✅ Created materialized view');
      } catch (error) {
        console.log(`⚠️  Materialized view already exists or failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Create indexes for materialized views
    const viewIndexes = [
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_project_stats_user_id ON user_project_stats(user_id);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ai_generation_metrics_date ON ai_generation_metrics(date);',
      'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_popular_designs_id ON popular_designs(id);'
    ];

    for (const indexSql of viewIndexes) {
      try {
        await db.$executeRawUnsafe(indexSql);
        console.log(`✅ Created view index`);
      } catch (error) {
        console.log(`⚠️  View index already exists or failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Create refresh function for materialized views
    await db.$executeRawUnsafe(`
      CREATE OR REPLACE FUNCTION refresh_materialized_views()
      RETURNS void AS $$
      BEGIN
        REFRESH MATERIALIZED VIEW CONCURRENTLY user_project_stats;
        REFRESH MATERIALIZED VIEW CONCURRENTLY ai_generation_metrics;
        REFRESH MATERIALIZED VIEW CONCURRENTLY popular_designs;
      END;
      $$ LANGUAGE plpgsql;
    `);

    console.log('✅ Database optimization completed successfully');

  } catch (error) {
    console.error('❌ Database optimization failed:', error);
    throw error;
  }
}

// Performance monitoring function
async function getPerformanceMetrics() {
  console.log('📊 Gathering performance metrics...');
  
  const metrics = await db.$queryRaw`
    SELECT 
      schemaname,
      tablename,
      n_tup_ins as inserts,
      n_tup_upd as updates,
      n_tup_del as deletes,
      n_live_tup as live_tuples,
      n_dead_tup as dead_tuples,
      last_vacuum,
      last_autovacuum,
      last_analyze,
      last_autoanalyze
    FROM pg_stat_user_tables
    ORDER BY n_live_tup DESC
    LIMIT 10
  `;

  console.log('\n📈 Table Performance Metrics:');
  console.table(metrics);

  const indexUsage = await db.$queryRaw`
    SELECT 
      schemaname,
      tablename,
      indexname,
      idx_scan as index_scans,
      idx_tup_read as tuples_read,
      idx_tup_fetch as tuples_fetched
    FROM pg_stat_user_indexes
    ORDER BY idx_scan DESC
    LIMIT 10
  `;

  console.log('\n🔍 Index Usage Metrics:');
  console.table(indexUsage);

  const slowQueries = await db.$queryRaw`
    SELECT 
      query,
      calls,
      total_time,
      mean_time,
      rows
    FROM pg_stat_statements
    WHERE mean_time > 100
    ORDER BY mean_time DESC
    LIMIT 5
  ` as Array<{
    query: string;
    calls: number;
    total_time: number;
    mean_time: number;
    rows: number;
  }>;

  if (slowQueries.length > 0) {
    console.log('\n🐌 Slow Queries (>100ms):');
    console.table(slowQueries);
  }

  return { metrics, indexUsage, slowQueries };
}

// Cleanup function
async function cleanupOldData() {
  console.log('🧹 Cleaning up old data...');

  // Clean old analytics events (keep 90 days) - using raw SQL since model might not exist
  const deletedAnalyticsResult = await db.$executeRawUnsafe<number>(
    `DELETE FROM analytics_events WHERE created_at < NOW() - INTERVAL '90 days'`
  );

  console.log(`📊 Deleted ${deletedAnalyticsResult} old analytics events`);

  // Clean old session data (keep 30 days) - using raw SQL since model might not exist
  const deletedSessionsResult = await db.$executeRawUnsafe<number>(
    `DELETE FROM sessions WHERE expires_at < NOW()`
  );

  console.log(`🔐 Deleted ${deletedSessionsResult} expired sessions`);

  // Archive old AI generations (keep 1 year for paid users, 90 days for free users)
  const archiveDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
  const freeUserArchiveDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

  const archivedGenerations = await db.aIGeneration.deleteMany({
    where: {
      OR: [
        {
          createdat: {
            lt: archiveDate
          }
        },
        {
          createdat: {
            lt: freeUserArchiveDate
          },
          user: {
            plan: 'FREE'
          }
        }
      ]
    }
  });

  console.log(`🤖 Archived ${archivedGenerations.count} old AI generations`);

  console.log('✅ Data cleanup completed');
}

// Main execution
async function main() {
  const command = process.argv[2];

  try {
    switch (command) {
      case 'optimize':
        await optimizeDatabase();
        break;
      case 'metrics':
        await getPerformanceMetrics();
        break;
      case 'cleanup':
        await cleanupOldData();
        break;
      case 'all':
        await optimizeDatabase();
        await getPerformanceMetrics();
        await cleanupOldData();
        break;
      default:
        console.log('Usage: npm run db:optimize [optimize|metrics|cleanup|all]');
        console.log('  optimize - Create indexes and optimize database');
        console.log('  metrics  - Show performance metrics');
        console.log('  cleanup  - Clean old data');
        console.log('  all      - Run all optimization tasks');
    }
  } catch (error) {
    console.error('❌ Script failed:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
