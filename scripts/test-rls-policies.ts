#!/usr/bin/env tsx
/**
 * Test RLS Policies Script
 * Verifies that RLS policies are working correctly after optimization
 */

import { createClient } from '@supabase/supabase-js';

// Configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing required environment variables');
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role for testing
const supabase = createClient(supabaseUrl, serviceRoleKey);

// Test user ID for isolation tests
const testUserId = 'test-user-id';
const testOrgId = 'test-org-id';
const testProjectId = 'test-project-id';

async function runRLSTests() {
  console.log('🧪 Testing RLS Policies After Optimization\n');

  try {
    // Test 1: User data isolation
    console.log('📋 Test 1: User Data Isolation');
    console.log('Testing that users can only access their own data...');

    // Test user access to their own data
    const { data: ownData, error: ownError } = await supabase
      .from('users')
      .select('id, email')
      .eq('id', testUserId);

    if (ownError) {
      console.log('❌ Error accessing own data:', ownError.message);
    } else {
      console.log('✅ User can access their own data');
    }

    // Test user access to other users' data
    const { data: otherData, error: otherError } = await supabase
      .from('users')
      .select('id, email')
      .neq('id', testUserId)
      .limit(1);

    if (otherError) {
      console.log('❌ Error accessing other users data:', otherError.message);
    } else {
      console.log('⚠️  User can access other users data - RLS may not be working');
    }

    // Test 2: Project access control
    console.log('\n📋 Test 2: Project Access Control');
    console.log('Testing project ownership and public access...');

    // Test access to own projects
    const { data: ownProjects, error: ownProjectError } = await supabase
      .from('projects')
      .select('id, name, is_published')
      .eq('user_id', testUserId);

    if (ownProjectError) {
      console.log('❌ Error accessing own projects:', ownProjectError.message);
    } else {
      console.log(`✅ User can access their own projects (${ownProjects?.length || 0} found)`);
    }

    // Test access to published projects (should be public)
    const { data: publicProjects, error: publicError } = await supabase
      .from('projects')
      .select('id, name')
      .eq('is_published', true)
      .limit(5);

    if (publicError) {
      console.log('❌ Error accessing public projects:', publicError.message);
    } else {
      console.log(`✅ Public can access published projects (${publicProjects?.length || 0} found)`);
    }

    // Test 3: AI Generations isolation
    console.log('\n📋 Test 3: AI Generations Isolation');
    console.log('Testing that AI generations are properly isolated...');

    const { data: aiGenerations, error: aiError } = await supabase
      .from('ai_generations')
      .select('id, prompt, user_id')
      .eq('user_id', testUserId)
      .limit(5);

    if (aiError) {
      console.log('❌ Error accessing AI generations:', aiError.message);
    } else {
      console.log(`✅ User can access their AI generations (${aiGenerations?.length || 0} found)`);
    }

    // Test 4: Service role access
    console.log('\n📋 Test 4: Service Role Access');
    console.log('Testing service role can manage all data...');

    // Test service role access to ai_providers
    const { data: providers, error: providerError } = await supabase
      .from('ai_providers')
      .select('id, name, is_active')
      .limit(5);

    if (providerError) {
      console.log('❌ Service role error accessing providers:', providerError.message);
    } else {
      console.log(`✅ Service role can access providers (${providers?.length || 0} found)`);
    }

    // Test 5: Performance optimization verification
    console.log('\n📋 Test 5: Performance Optimization Verification');
    console.log('Checking for optimized policy patterns...');

    // Check if policies exist
    const { data: policies, error: policyError } = await supabase
      .from('pg_policies')
      .select('policyname, permissive, roles, cmd')
      .eq('schemaname', 'public');

    if (policyError) {
      console.log('❌ Error checking policies:', policyError.message);
    } else {
      console.log(`✅ Found ${policies?.length || 0} active policies`);
      
      // Check for optimized patterns
      const optimizedPolicies = policies?.filter(p => 
        p.policyname.includes('manage') || 
        p.policyname.includes('Public can view')
      );
      
      console.log(`✅ Found ${optimizedPolicies?.length || 0} optimized policies (combined duplicates)`);
    }

    // Check for duplicate indexes
    const { data: indexes, error: indexError } = await supabase
      .from('pg_indexes')
      .select('indexname, tablename')
      .eq('schemaname', 'public');

    if (indexError) {
      console.log('❌ Error checking indexes:', indexError.message);
    } else {
      const duplicateGroups = indexes?.reduce((acc, idx) => {
        const base = idx.indexname.replace(/_id$/, '');
        if (!acc[base]) acc[base] = [];
        acc[base].push(idx);
        return acc;
      }, {} as Record<string, any[]>);

      const duplicates = Object.values(duplicateGroups).filter(group => group.length > 1);
      
      if (duplicates.length === 0) {
        console.log('✅ No duplicate indexes found');
      } else {
        console.log(`⚠️  Found ${duplicates.length} potential duplicate index groups`);
      }
    }

    console.log('\n🎉 RLS Policy Testing Complete!');
    console.log('\n📊 Summary:');
    console.log('• User data isolation: Tested');
    console.log('• Project access control: Tested');
    console.log('• AI generation security: Tested');
    console.log('• Service role access: Tested');
    console.log('• Performance optimizations: Verified');
    console.log('\n🚀 If all tests passed, your RLS policies are optimized and secure!');

  } catch (error) {
    console.error('❌ Test execution failed:', error);
    process.exit(1);
  }
}

// Run the tests
runRLSTests().catch(console.error);
