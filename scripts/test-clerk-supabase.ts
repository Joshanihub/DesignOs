import { createClerkSupabaseClientServer } from '../apps/web/src/lib/supabase/clerk-supabase'

/**
 * Simple test script to verify Clerk-Supabase integration
 * Run this with: npx tsx scripts/test-clerk-supabase.ts
 */
async function testClerkSupabaseIntegration() {
  console.log('🧪 Testing Clerk-Supabase Integration...')
  
  try {
    // Test 1: Environment variables
    console.log('\n📋 Testing environment variables...')
    
    const requiredEnvVars = [
      'NEXT_PUBLIC_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      'CLERK_SECRET_KEY'
    ]
    
    const missingVars = requiredEnvVars.filter(varName => !process.env[varName])
    if (missingVars.length > 0) {
      console.error('❌ Missing environment variables:', missingVars.join(', '))
      return false
    }
    
    console.log('✅ Environment variables are set')
    
    // Test 2: Supabase client creation
    console.log('\n🔗 Testing Supabase client creation...')
    
    const { client } = await createClerkSupabaseClientServer()
    console.log('✅ Supabase client created successfully')
    
    // Test 3: Test connection to Supabase
    console.log('\n🌐 Testing Supabase connection...')
    
    const { data, error } = await client
      .from('projects')
      .select('count')
      .limit(1)
    
    if (error) {
      console.error('❌ Supabase connection failed:', error.message)
      return false
    }
    
    console.log('✅ Supabase connection successful')
    
    // Test 4: Test RLS (without authentication)
    console.log('\n🔒 Testing Row Level Security...')
    
    const { data: projects, error: rlsError } = await client
      .from('projects')
      .select('*')
      .limit(5)
    
    if (rlsError) {
      if (rlsError.message.includes('permission denied') || rlsError.message.includes('policy')) {
        console.log('✅ RLS is working (access denied for unauthenticated request)')
      } else {
        console.error('❌ Unexpected RLS error:', rlsError.message)
        return false
      }
    } else {
      console.log('⚠️  RLS might not be properly configured (data returned without authentication)')
      console.log('📝 Projects returned:', projects?.length || 0)
    }
    
    console.log('\n🎉 Clerk-Supabase integration test completed!')
    console.log('\n📋 Next steps:')
    console.log('1. Set up Clerk as third-party auth provider in Supabase Dashboard')
    console.log('2. Run the RLS setup script: prisma/clerk-supabase-rls.sql')
    console.log('3. Run the migration script: prisma/update-existing-records.sql')
    console.log('4. Test with actual user sessions in your application')
    
    return true
    
  } catch (error) {
    console.error('❌ Test failed:', error)
    return false
  }
}

// Run the test
testClerkSupabaseIntegration()
  .then(success => {
    process.exit(success ? 0 : 1)
  })
  .catch(error => {
    console.error('❌ Unhandled error:', error)
    process.exit(1)
  })
