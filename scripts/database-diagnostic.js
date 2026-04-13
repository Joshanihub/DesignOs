const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://efssizpdusgiwwcztktd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmc3NpenBkdXNnaXd3Y3p0a3RkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDg2NTM5MywiZXhwIjoyMDkwNDQxMzkzfQ.nM8c27dBC8cEslBhFm5c1F3ZveX04ZoU0sJ7S4xB1zs'
);

async function runDatabaseDiagnostic() {
  console.log('🔍 DATABASE SCHEMA DIAGNOSTIC TOOL\n');
  console.log('=====================================\n');

  try {
    // 1. Check all tables exist
    console.log('📋 1. TABLE EXISTENCE CHECK');
    const tables = ['users', 'social_accounts', 'user_sessions', 'projects', 'ai_generations'];
    
    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('count')
        .limit(1);
      
      if (error) {
        console.log(`❌ ${table}:`, error.message);
      } else {
        console.log(`✅ ${table}: exists (${data[0]?.count || 0} records)`);
      }
    }

    // 2. Check actual column names for each table
    console.log('\n📋 2. COLUMN NAME ANALYSIS');
    
    // Users table columns
    console.log('\n👥 Users Table Columns:');
    const userColumns = [
      'id', 'uuid', 'email', 'name',
      'authprovider', 'authProvider', 'auth_provider',
      'emailverified', 'emailVerified', 'email_verified',
      'plan', 'aigenerationsused', 'aigenerationslimit',
      'createdat', 'created_at', 'createdAt',
      'updatedat', 'updated_at', 'updatedAt'
    ];
    
    for (const col of userColumns) {
      const { error } = await supabase
        .from('users')
        .select(col)
        .limit(1);
      
      if (error && error.message.includes('does not exist')) {
        console.log(`  ❌ ${col}: does not exist`);
      } else if (!error) {
        console.log(`  ✅ ${col}: exists`);
      }
    }

    // Social accounts table columns
    console.log('\n🔗 Social Accounts Table Columns:');
    const socialColumns = [
      'id', 'user_id', 'userid', 'userId',
      'provider', 'provideruserid', 'provider_user_id', 'providerUserId',
      'provideremail', 'provider_email', 'providerEmail',
      'providerdata', 'provider_data', 'providerData',
      'createdat', 'created_at', 'createdAt',
      'updatedat', 'updated_at', 'updatedAt'
    ];
    
    for (const col of socialColumns) {
      const { error } = await supabase
        .from('social_accounts')
        .select(col)
        .limit(1);
      
      if (error && error.message.includes('does not exist')) {
        console.log(`  ❌ ${col}: does not exist`);
      } else if (!error) {
        console.log(`  ✅ ${col}: exists`);
      }
    }

    // User sessions table columns
    console.log('\n🎟 User Sessions Table Columns:');
    const sessionColumns = [
      'id', 'user_id', 'userid', 'userId',
      'tokenhash', 'token_hash', 'tokenHash',
      'refreshhash', 'refresh_hash', 'refreshTokenHash', 'refresh_token_hash',
      'devicefingerprint', 'device_fingerprint', 'deviceFingerprint',
      'ipaddress', 'ip_address', 'ipAddress',
      'useragent', 'user_agent', 'userAgent',
      'expiresat', 'expires_at', 'expiresAt',
      'createdat', 'created_at', 'createdAt'
    ];
    
    for (const col of sessionColumns) {
      const { error } = await supabase
        .from('user_sessions')
        .select(col)
        .limit(1);
      
      if (error && error.message.includes('does not exist')) {
        console.log(`  ❌ ${col}: does not exist`);
      } else if (!error) {
        console.log(`  ✅ ${col}: exists`);
      }
    }

    // 3. Check for data consistency issues
    console.log('\n🔍 3. DATA CONSISTENCY CHECK');
    
    // Check for orphaned social accounts
    console.log('\\n🔗 Checking orphaned social accounts...');
    const { data: orphanedSocial, error: orphanedError } = await supabase
      .from('social_accounts')
      .select('id, provider, provideruserid')
      .is('user_id', null);
    
    if (orphanedError) {
      console.error('❌ Error checking orphaned social accounts:', orphanedError.message);
    } else {
      if (orphanedSocial && orphanedSocial.length > 0) {
        console.log(`\\n📊 Found ${orphanedSocial.length} orphaned social accounts\\n`);
        orphanedSocial.forEach(account => {
          console.log(`   - ID: ${account.id}, Provider: ${account.provider}, User ID: ${account.provideruserid}`);
        });
      } else {
        console.log('\u2705 No orphaned social accounts found');
      }
    }

    // Check for orphaned sessions
    console.log('\\n\u2709 Checking orphaned sessions...');
    const { data: orphanedSessions, error: sessionError } = await supabase
      .from('user_sessions')
      .select('id, created_at, expires_at')
      .is('user_id', null);
    
    if (sessionError) {
      console.error('\u2718 Error checking orphaned sessions:', sessionError.message);
    } else {
      if (orphanedSessions && orphanedSessions.length > 0) {
        console.log(`\n\u2709 Found ${orphanedSessions.length} orphaned sessions:\n`);
        orphanedSessions.forEach(session => {
          console.log(`   - ID: ${session.id}, Created: ${session.created_at}, Expires: ${session.expires_at}`);
        });
      } else {
        console.log('\u2705 No orphaned sessions found');
      }
    }

    // 4. Check projects table structure
    console.log('\n📁 4. PROJECTS TABLE ANALYSIS');
    const projectColumns = [
      'id', 'name', 'slug', 'description', 'thumbnail',
      'htmlcontent', 'csscontent', 'jscontent',
      'componenttree', 'designtokens', 'metadata',
      'framework', 'ispublished', 'publishedslug',
      'userid', 'organizationid',
      'createdat', 'created_at', 'createdAt',
      'updatedat', 'updated_at', 'updatedAt'
    ];
    
    for (const col of projectColumns) {
      const { error } = await supabase
        .from('projects')
        .select(col)
        .limit(1);
      
      if (error && error.message.includes('does not exist')) {
        console.log(`  ❌ ${col}: does not exist`);
      } else if (!error) {
        console.log(`  ✅ ${col}: exists`);
      }
    }

    // 5. Sample data analysis
    console.log('\\n📊 5. SAMPLE DATA ANALYSIS');
    
    const { data: sampleUsers, error: userSampleError } = await supabase
      .from('users')
      .select('id, email, authprovider, createdat')
      .limit(5);
    
    if (userSampleError) {
      console.error('\\u001b[31m\\u2718\\u001b[0m Error sampling users:', userSampleError.message);
    } else {
      console.log('\\n\u2709 Sample Users:');
      sampleUsers?.forEach(user => {
        console.log(`   - ${user.email} (${user.authprovider}) - ${user.createdat}`);
      });
    }

    const { data: sampleProjects, error: projectSampleError } = await supabase
      .from('projects')
      .select('id, name, userid, createdat')
      .limit(5);
    
    if (projectSampleError) {
      console.error(' Error sampling projects:', projectSampleError.message);
    } else {
      console.log('\n Sample Projects:');
      sampleProjects?.forEach(project => {
        console.log(`   - ${project.name} (${project.slug})`);
        console.log('   ID:', project.id);
        console.log('   User ID:', project.userid || 'NULL');
        console.log('   Framework:', project.framework);
        console.log('   Has HTML:', !!project.htmlcontent);
        console.log('   Has CSS:', !!project.csscontent);
        console.log('   Has JS:', !!project.jscontent);
        console.log('   Has Component Tree:', !!project.componenttree);
        console.log('   Has Design Tokens:', !!project.designtokens);
        console.log('   Has Metadata:', !!project.metadata);
        console.log('   Created:', project.createdat);
        console.log('   Updated:', project.updatedat);

        // Check for project completion
        const isComplete = project.htmlcontent && project.csscontent && project.jscontent;
        console.log('   Status:', isComplete ? ' COMPLETE' : ' INCOMPLETE');

        if (!isComplete) {
          console.log('   Missing components:');
          if (!project.htmlcontent) console.log('     - HTML content');
          if (!project.csscontent) console.log('     - CSS content');
          if (!project.jscontent) console.log('     - JS content');
          if (!project.componenttree) console.log('     - Component tree');
          if (!project.designtokens) console.log('     - Design tokens');
          if (!project.metadata) console.log('     - Metadata');
        }
      });
    }

    console.log('\\n\u001b[33m\u2709\u001b[0m RECOMMENDATIONS:');
    console.log('=====================================\\n');
    
    console.log('1. CONSISTENT COLUMN NAMING:');
    console.log('   - Use snake_case for all database columns');
    console.log('   - Update Prisma schema to match database reality');
    console.log('   - Consider using database migration to standardize naming');
    
    console.log('\\n2. FOREIGN KEY CLEANUP:');
    console.log('   - Remove orphaned social accounts and sessions');
    console.log('   - Add proper cascade delete rules');
    
    console.log('\\n3. PROJECT ALIGNMENT:');
    console.log('   - Ensure all projects reference valid users');
    console.log('   - Check for missing metadata or component trees');
    
    console.log('\\n4. NEXT STEPS:');
    console.log('   a. Run this diagnostic: node scripts/database-diagnostic.js');
    console.log('   b. Fix any identified issues');
    console.log('   c. Test OAuth flow again');
    console.log('   d. Verify project creation works');

  } catch (error) {
    console.error('\\u001b[31m\\u2718\\u001b[0m Diagnostic failed:', error.message);
  }
}

// Run the diagnostic
runDatabaseDiagnostic();
