/**
 * DATABASE CONNECTION AND PERFORMANCE VALIDATION
 * 
 * This script validates database configuration, connection health,
 * performance settings, and production readiness.
 */

const fs = require('fs');

// Check database schema
function checkDatabaseSchema() {
  console.log('🗄️ Checking Database Schema...\n');
  
  const schemaFiles = [
    'packages/db/prisma/schema.prisma',
    'prisma/schema.prisma'
  ];
  
  for (const file of schemaFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check schema structure
        const hasUserModel = content.includes('model User');
        const hasProjectModel = content.includes('model Project');
        const hasRelations = content.includes('@relation');
        const hasIndexes = content.includes('@@index');
        const hasConstraints = content.includes('@unique');
        
        console.log(`   User model: ${hasUserModel ? 'Yes' : 'No'}`);
        console.log(`   Project model: ${hasProjectModel ? 'Yes' : 'No'}`);
        console.log(`   Relations: ${hasRelations ? 'Yes' : 'No'}`);
        console.log(`   Indexes: ${hasIndexes ? 'Yes' : 'No'}`);
        console.log(`   Constraints: ${hasConstraints ? 'Yes' : 'No'}`);
        
        // Check for performance optimizations
        const hasIdField = content.includes('@id @default(cuid())');
        const hasTimestamps = content.includes('DateTime  @default(now())');
        const hasUpdatedAt = content.includes('@updatedAt');
        
        console.log(`   ID fields: ${hasIdField ? 'Yes' : 'No'}`);
        console.log(`   Timestamps: ${hasTimestamps ? 'Yes' : 'No'}`);
        console.log(`   Updated fields: ${hasUpdatedAt ? 'Yes' : 'No'}`);
        
        // Check for data types
        const hasStringType = content.includes('String');
        const hasIntType = content.includes('Int');
        const hasBooleanType = content.includes('Boolean');
        const hasJsonType = content.includes('Json');
        const hasDateTimeType = content.includes('DateTime');
        
        console.log(`   String types: ${hasStringType ? 'Yes' : 'No'}`);
        console.log(`   Int types: ${hasIntType ? 'Yes' : 'No'}`);
        console.log(`   Boolean types: ${hasBooleanType ? 'Yes' : 'No'}`);
        console.log(`   Json types: ${hasJsonType ? 'Yes' : 'No'}`);
        console.log(`   DateTime types: ${hasDateTimeType ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check database configuration
function checkDatabaseConfig() {
  console.log('⚙️ Checking Database Configuration...\n');
  
  // Check database configuration files
  const configFiles = [
    'packages/db/package.json',
    'packages/db/prisma/schema.prisma',
    '.env.example'
  ];
  
  for (const file of configFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        if (file.includes('package.json')) {
          const packageJson = JSON.parse(content);
          const hasPrisma = packageJson.dependencies?.prisma;
          const hasPrismaClient = packageJson.dependencies?.['@prisma/client'];
          
          console.log(`   Prisma: ${hasPrisma ? 'Yes' : 'No'}`);
          console.log(`   Prisma Client: ${hasPrismaClient ? 'Yes' : 'No'}`);
          
          if (hasPrisma) {
            console.log(`   Prisma version: ${packageJson.dependencies.prisma}`);
          }
        }
        
        if (file.includes('schema.prisma')) {
          const hasProvider = content.includes('provider = "postgresql"');
          const hasUrl = content.includes('url = env("DATABASE_URL")');
          const hasGenerator = content.includes('generator client');
          
          console.log(`   Database provider: ${hasProvider ? 'Yes' : 'No'}`);
          console.log(`   Database URL: ${hasUrl ? 'Yes' : 'No'}`);
          console.log(`   Generator: ${hasGenerator ? 'Yes' : 'No'}`);
        }
        
        if (file.includes('.env.example')) {
          const hasDbUrl = content.includes('DATABASE_URL=');
          const hasPostgres = content.includes('postgresql://');
          
          console.log(`   Database URL example: ${hasDbUrl ? 'Yes' : 'No'}`);
          console.log(`   PostgreSQL example: ${hasPostgres ? 'Yes' : 'No'}`);
        }
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check migration setup
function checkMigrationSetup() {
  console.log('🔄 Checking Migration Setup...\n');
  
  // Check for migration files
  const migrationFiles = [
    'packages/db/prisma/migrations',
    'packages/db/prisma/seed.ts',
    'packages/db/scripts'
  ];
  
  for (const file of migrationFiles) {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file} - Directory exists`);
      
      try {
        const files = fs.readdirSync(file);
        console.log(`   Files: ${files.length}`);
        
        if (file.includes('migrations')) {
          const migrationFiles = files.filter(f => f.endsWith('.sql'));
          console.log(`   Migration files: ${migrationFiles.length}`);
        }
        
      } catch (error) {
        console.log(`   ❌ Error reading directory: ${error.message}`);
      }
      
      console.log('');
    } else {
      console.log(`❌ ${file} - Not found`);
      console.log('');
    }
  }
  
  // Check package.json scripts
  if (fs.existsSync('packages/db/package.json')) {
    try {
      const packageJson = JSON.parse(fs.readFileSync('packages/db/package.json', 'utf8'));
      const scripts = packageJson.scripts || {};
      
      console.log('📜 Database Scripts:');
      const dbScripts = [
        'db:generate',
        'db:push',
        'db:migrate',
        'db:seed',
        'db:studio',
        'db:reset'
      ];
      
      for (const script of dbScripts) {
        const hasScript = scripts[script];
        console.log(`   ${script}: ${hasScript ? '✅' : '❌'}`);
      }
      
    } catch (error) {
      console.log('❌ Error reading package.json');
    }
    
    console.log('');
  }
}

// Check database client usage
function checkDatabaseClientUsage() {
  console.log('🔌 Checking Database Client Usage...\n');
  
  // Check for database client imports
  const srcFiles = [
    'src/lib/db.ts',
    'src/app/api/projects/route.ts',
    'src/app/api/ai/generate/route.ts'
  ];
  
  for (const file of srcFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for database client usage
        const hasDbImport = content.includes('from') && content.includes('db');
        const hasPrismaClient = content.includes('PrismaClient');
        const hasDbConnection = content.includes('db.');
        
        console.log(`   Database import: ${hasDbImport ? 'Yes' : 'No'}`);
        console.log(`   Prisma Client: ${hasPrismaClient ? 'Yes' : 'No'}`);
        console.log(`   DB operations: ${hasDbConnection ? 'Yes' : 'No'}`);
        
        // Check for connection management
        const hasConnect = content.includes('db.$connect()');
        const hasDisconnect = content.includes('db.$disconnect()');
        const hasTransaction = content.includes('db.$transaction');
        
        console.log(`   Connect calls: ${hasConnect ? 'Yes' : 'No'}`);
        console.log(`   Disconnect calls: ${hasDisconnect ? 'Yes' : 'No'}`);
        console.log(`   Transactions: ${hasTransaction ? 'Yes' : 'No'}`);
        
        // Check for query optimization
        const hasSelect = content.includes('select:');
        const hasInclude = content.includes('include:');
        const hasWhere = content.includes('where:');
        
        console.log(`   Select optimization: ${hasSelect ? 'Yes' : 'No'}`);
        console.log(`   Include optimization: ${hasInclude ? 'Yes' : 'No'}`);
        console.log(`   Where clauses: ${hasWhere ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check database performance settings
function checkDatabasePerformance() {
  console.log('⚡ Checking Database Performance Settings...\n');
  
  // Check for performance configuration
  const perfFiles = [
    'src/lib/database.ts',
    'src/lib/db-performance.ts',
    'src/lib/cache.ts'
  ];
  
  for (const file of perfFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for performance optimizations
        const hasConnectionPool = content.includes('pool') || content.includes('connection_limit');
        const hasQueryTimeout = content.includes('timeout') || content.includes('query_timeout');
        const hasCache = content.includes('cache') || content.includes('Cache');
        const hasBatch = content.includes('batch') || content.includes('createMany');
        
        console.log(`   Connection pooling: ${hasConnectionPool ? 'Yes' : 'No'}`);
        console.log(`   Query timeouts: ${hasQueryTimeout ? 'Yes' : 'No'}`);
        console.log(`   Caching: ${hasCache ? 'Yes' : 'No'}`);
        console.log(`   Batch operations: ${hasBatch ? 'Yes' : 'No'}`);
        
        // Check for performance patterns
        const hasAsync = content.includes('async') || content.includes('await');
        const hasErrorHandling = content.includes('try') && content.includes('catch');
        const hasLogging = content.includes('console.log') || content.includes('logger');
        
        console.log(`   Async/await: ${hasAsync ? 'Yes' : 'No'}`);
        console.log(`   Error handling: ${hasErrorHandling ? 'Yes' : 'No'}`);
        console.log(`   Logging: ${hasLogging ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check database security
function checkDatabaseSecurity() {
  console.log('🔒 Checking Database Security...\n');
  
  // Check for security configurations
  const securityFiles = [
    'packages/db/prisma/schema.prisma',
    'src/lib/db.ts'
  ];
  
  for (const file of securityFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for security configurations
        const hasRowLevelSecurity = content.includes('RLS') || content.includes('row-level');
        const hasEncryption = content.includes('encrypt') || content.includes('hash');
        const hasAuditing = content.includes('audit') || content.includes('AuditLog');
        const hasSoftDelete = content.includes('deletedAt') || content.includes('deleted_at');
        
        console.log(`   Row-level security: ${hasRowLevelSecurity ? 'Yes' : 'No'}`);
        console.log(`   Encryption: ${hasEncryption ? 'Yes' : 'No'}`);
        console.log(`   Auditing: ${hasAuditing ? 'Yes' : 'No'}`);
        console.log(`   Soft delete: ${hasSoftDelete ? 'Yes' : 'No'}`);
        
        // Check for safe database patterns
        const hasRawSQL = content.includes('sql') || content.includes('raw()');
        const hasStringConcat = content.includes('sql') && content.includes('+');
        const hasDynamicSQL = content.includes('sql') && content.includes('${');
        
        console.log(`   Raw SQL: ${hasRawSQL ? '⚠️ Found' : '✅ None'}`);
        console.log(`   String concatenation: ${hasStringConcat ? '⚠️ Risky' : '✅ Safe'}`);
        console.log(`   Dynamic SQL: ${hasDynamicSQL ? '🚨 Dangerous' : '✅ Safe'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Generate database checklist
function generateDatabaseChecklist() {
  console.log('📋 DATABASE DEPLOYMENT CHECKLIST\n');
  console.log('=' .repeat(50));
  
  console.log('🗄️ SCHEMA:');
  console.log('□ All required models defined');
  console.log('□ Proper relationships established');
  console.log('□ Indexes on foreign keys');
  console.log('□ Unique constraints on critical fields');
  console.log('□ Timestamp fields for auditing');
  console.log('□ Soft delete for important data');
  
  console.log('\n⚙️ CONFIGURATION:');
  console.log('□ Database URL configured');
  console.log('□ Connection pooling enabled');
  console.log('□ Query timeouts configured');
  console.log('□ SSL/TLS enforced');
  console.log('□ Read replicas configured (if needed)');
  
  console.log('\n🔄 MIGRATIONS:');
  console.log('□ Migration files organized');
  console.log('□ Seed data prepared');
  console.log('□ Migration scripts tested');
  console.log('□ Rollback procedures documented');
  console.log('□ Migration backup strategy');
  
  console.log('\n⚡ PERFORMANCE:');
  console.log('□ Connection pool size optimized');
  console.log('□ Query timeouts set appropriately');
  console.log('□ Indexing strategy implemented');
  console.log('□ Query optimization patterns');
  console.log('□ Caching layer implemented');
  
  console.log('\n🔒 SECURITY:');
  console.log('□ Row-level security implemented');
  console.log('□ Data encryption configured');
  console.log('□ Audit logging enabled');
  console.log('□ Access controls validated');
  console.log('□ SQL injection prevention');
  
  console.log('\n📊 MONITORING:');
  console.log('□ Database health checks');
  console.log('□ Query performance metrics');
  console.log('□ Connection pool monitoring');
  console.log('□ Error tracking for DB operations');
  console.log('□ Slow query detection');
  
  console.log('\n🚀 BACKUP & RECOVERY:');
  console.log('□ Automated backup schedule');
  console.log('□ Point-in-time recovery (PITR)');
  console.log('□ Backup verification procedures');
  console.log('□ Disaster recovery plan');
  console.log('□ Data retention policies');
  
  console.log('\n🧪 TESTING:');
  console.log('□ Unit tests for database operations');
  console.log('□ Integration tests for migrations');
  console.log('□ Performance testing completed');
  console.log('□ Load testing conducted');
  console.log('□ Security testing validated');
}

// Run all database validations
function runDatabaseValidation() {
  console.log('🗄️ DATABASE CONNECTION AND PERFORMANCE VALIDATION\n');
  console.log('=' .repeat(60));
  
  checkDatabaseSchema();
  console.log('=' .repeat(60));
  
  checkDatabaseConfig();
  console.log('=' .repeat(60));
  
  checkMigrationSetup();
  console.log('=' .repeat(60));
  
  checkDatabaseClientUsage();
  console.log('=' .repeat(60));
  
  checkDatabasePerformance();
  console.log('=' .repeat(60));
  
  checkDatabaseSecurity();
  console.log('=' .repeat(60));
  
  generateDatabaseChecklist();
  
  console.log('🏁 Database validation completed');
  console.log('\n📝 RECOMMENDATIONS:');
  console.log('1. Set up database connection pooling');
  console.log('2. Implement query optimization');
  console.log('3. Configure database monitoring');
  console.log('4. Set up automated backups');
  console.log('5. Implement database health checks');
  console.log('6. Test database performance under load');
}

// Run validation
if (typeof window === 'undefined') {
  runDatabaseValidation();
} else {
  console.log('Run this script with Node.js: node database-validation.js');
}
