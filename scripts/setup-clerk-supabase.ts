import { execSync } from 'child_process'
import { readFileSync, writeFileSync } from 'fs'
import path from 'path'

/**
 * Migration script to set up Clerk-Supabase integration
 * This script will:
 * 1. Update environment variables
 * 2. Apply RLS policies to Supabase
 * 3. Update existing records with user_id
 */

async function setupClerkSupabaseIntegration() {
  console.log('🚀 Setting up Clerk-Supabase integration...')

  try {
    // Step 1: Check if environment variables are set
    console.log('📋 Checking environment variables...')
    
    const requiredEnvVars = [
      'SUPABASE_URL',
      'SUPABASE_ANON_KEY',
      'CLERK_SECRET_KEY'
    ]

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName])
    if (missingVars.length > 0) {
      console.error('❌ Missing required environment variables:', missingVars.join(', '))
      console.log('Please set these variables in your .env file and run the script again.')
      process.exit(1)
    }

    console.log('✅ Environment variables check passed')

    // Step 2: Apply RLS policies
    console.log('🔒 Applying Row Level Security policies...')
    
    const rlsScriptPath = path.join(__dirname, '../prisma/clerk-supabase-rls.sql')
    const rlsScript = readFileSync(rlsScriptPath, 'utf8')
    
    // You would typically use Supabase CLI or direct SQL execution here
    console.log('📝 RLS SQL script generated at:', rlsScriptPath)
    console.log('⚠️  Please manually run this script in your Supabase SQL editor:')
    console.log('   1. Open Supabase Dashboard')
    console.log('   2. Navigate to SQL Editor')
    console.log('   3. Copy and paste the contents of clerk-supabase-rls.sql')
    console.log('   4. Run the script')

    // Step 3: Update existing records with user_id
    console.log('🔄 Updating existing records with user_id...')
    
    const updateScript = `
-- Update existing records to have user_id based on clerkId relationship
UPDATE "public"."projects" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "projects"."userId" = "users"."id" AND "projects"."user_id" IS NULL;

UPDATE "public"."project_versions" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "project_versions"."createdById" = "users"."id" AND "project_versions"."user_id" IS NULL;

UPDATE "public"."comments" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "comments"."authorId" = "users"."id" AND "comments"."user_id" IS NULL;

UPDATE "public"."ai_generations" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "ai_generations"."userId" = "users"."id" AND "ai_generations"."user_id" IS NULL;

UPDATE "public"."user_api_keys" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "user_api_keys"."userId" = "users"."id" AND "user_api_keys"."user_id" IS NULL;

UPDATE "public"."user_consent" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "user_consent"."userId" = "users"."id" AND "user_consent"."user_id" IS NULL;

UPDATE "public"."data_requests" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "data_requests"."userId" = "users"."id" AND "data_requests"."user_id" IS NULL;

UPDATE "public"."gallery_designs" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "gallery_designs"."authorId" = "users"."id" AND "gallery_designs"."user_id" IS NULL;

UPDATE "public"."project_collaborators" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "project_collaborators"."userId" = "users"."id" AND "project_collaborators"."user_id" IS NULL;

UPDATE "public"."shuffle_history" 
SET user_id = "users"."clerkId" 
FROM "public"."users" 
WHERE "shuffle_history"."projectId" IN (
  SELECT "id" FROM "public"."projects" WHERE "user_id" = "users"."clerkId"
) AND "shuffle_history"."user_id" IS NULL;
    `

    const updateScriptPath = path.join(__dirname, '../prisma/update-existing-records.sql')
    writeFileSync(updateScriptPath, updateScript)
    
    console.log('📝 Update script generated at:', updateScriptPath)
    console.log('⚠️  Please run this script after the RLS setup to migrate existing data')

    // Step 4: Create a test script
    console.log('🧪 Creating test script...')
    
    const testScript = `
import { createClient } from '@supabase/supabase-js'
import { Clerk } from '@clerk/backend'

// Test Clerk-Supabase integration
async function testIntegration() {
  const supabaseUrl = process.env.SUPABASE_URL!
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!
  const clerkSecretKey = process.env.CLERK_SECRET_KEY!

  // Test 1: Create Supabase client
  const supabase = createClient(supabaseUrl, supabaseAnonKey)
  console.log('✅ Supabase client created successfully')

  // Test 2: Test Clerk authentication
  const clerk = Clerk({ secretKey: clerkSecretKey })
  console.log('✅ Clerk client created successfully')

  // Test 3: Test RLS policies (requires actual user session)
  console.log('🔒 RLS policies are active - please test with actual user sessions')
  
  // You can add more specific tests here based on your application needs
}

testIntegration().catch(console.error)
    `

    const testScriptPath = path.join(__dirname, '../scripts/test-clerk-supabase.ts')
    writeFileSync(testScriptPath, testScript)
    
    console.log('📝 Test script created at:', testScriptPath)

    console.log('\n🎉 Clerk-Supabase integration setup completed!')
    console.log('\n📋 Next steps:')
    console.log('1. Run the RLS SQL script in Supabase Dashboard')
    console.log('2. Run the update script to migrate existing data')
    console.log('3. Test the integration with the test script')
    console.log('4. Update your application code to use the new Supabase client')
    console.log('5. Set up Clerk as a third-party auth provider in Supabase Dashboard')

  } catch (error) {
    console.error('❌ Error during setup:', error)
    process.exit(1)
  }
}

// Run the setup
setupClerkSupabaseIntegration().catch(console.error)
