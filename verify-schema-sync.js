// Verify Schema Synchronization
require('dotenv').config({ path: './apps/web/.env.local' });

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifySchemaSync() {
  console.log('🔍 Verifying Schema Synchronization\n');

  try {
    // Get actual database columns
    console.log('1. Getting actual database columns...');
    const { data: dbColumns, error: dbError } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (dbError) {
      console.error('❌ Failed to get database columns:', dbError.message);
      return;
    }

    const actualColumns = dbColumns.length > 0 ? Object.keys(dbColumns[0]) : [];
    console.log('✅ Actual database columns:', actualColumns);
    console.log('');

    // Prisma schema mapping (updated to match database)
    const prismaMapping = {
      'id': 'id',
      'uuid': 'uuid', 
      'email': 'email',
      'name': 'name',
      'avatar': 'avatar',
      'plan': 'plan',
      'aiGenerationsUsed': 'ai_generations_used',
      'aiGenerationsLimit': 'ai_generations_limit',
      'projectLimit': 'project_limit',
      'stripeCustomerId': 'stripe_customer_id',
      'styleProfile': 'styleprofile',
      'customSkills': 'customskills',
      'brandKit': 'brandkit',
      'passwordHash': 'passwordhash',
      'authProvider': 'authprovider',
      'emailVerified': 'emailverified',
      'hasCompletedOnboarding': 'hascompletedonboarding',
      'loginAttempts': 'loginattempts',
      'lockedUntil': 'lockeduntil',
      'lastLoginAt': 'lastloginat',
      'createdAt': 'created_at',
      'updatedAt': 'updated_at',
      'passwordResetToken': 'passwordresettoken',
      'passwordResetExpires': 'passwordresetexpires'
    };

    const prismaColumns = Object.values(prismaMapping);
    console.log('✅ Prisma schema columns:', prismaColumns);
    console.log('');

    // Check synchronization
    console.log('2. Checking synchronization...');
    
    const missingFromDB = prismaColumns.filter(col => !actualColumns.includes(col));
    const extraInDB = actualColumns.filter(col => !prismaColumns.includes(col));
    
    if (missingFromDB.length === 0 && extraInDB.length === 0) {
      console.log('✅ PERFECT SYNC: Database and Prisma schema are identical!');
    } else {
      if (missingFromDB.length > 0) {
        console.log('⚠️  Missing from database:', missingFromDB);
      }
      if (extraInDB.length > 0) {
        console.log('⚠️  Extra in database:', extraInDB);
      }
    }
    console.log('');

    // Check critical authentication columns
    console.log('3. Checking critical authentication columns...');
    const criticalColumns = [
      'id', 'email', 'passwordhash', 'authprovider', 'emailverified', 
      'hascompletedonboarding', 'loginattempts', 'lockeduntil', 'lastloginat',
      'passwordresettoken', 'passwordresetexpires'
    ];

    const missingCritical = criticalColumns.filter(col => !actualColumns.includes(col));
    if (missingCritical.length === 0) {
      console.log('✅ All critical authentication columns present');
    } else {
      console.log('❌ Missing critical columns:', missingCritical);
    }
    console.log('');

    // Check for problematic duplicate columns
    console.log('4. Checking for problematic duplicate columns...');
    const problematicDuplicates = [
      'password_hash', 'email_verified', 'last_login_at', 'login_attempts',
      'locked_until', 'has_completed_onboarding', 'style_profile', 
      'custom_skills', 'brand_kit', 'auth_provider'
    ];

    const foundDuplicates = problematicDuplicates.filter(col => actualColumns.includes(col));
    if (foundDuplicates.length === 0) {
      console.log('✅ No problematic duplicate columns found');
    } else {
      console.log('❌ Found problematic duplicates:', foundDuplicates);
    }
    console.log('');

    // Final verification
    console.log('5. Final verification...');
    const isPerfectSync = missingFromDB.length === 0 && 
                         extraInDB.length === 0 && 
                         missingCritical.length === 0 && 
                         foundDuplicates.length === 0;

    if (isPerfectSync) {
      console.log('🎉 SUCCESS: Database and Prisma schema are perfectly synchronized!');
      console.log('✅ No schema mismatches');
      console.log('✅ No duplicate columns');
      console.log('✅ All authentication columns present');
      console.log('✅ Ready for production');
    } else {
      console.log('⚠️  Schema synchronization issues detected');
      console.log('❌ Please review the issues above');
    }

    console.log('\n📊 Summary:');
    console.log(`   - Database columns: ${actualColumns.length}`);
    console.log(`   - Prisma columns: ${prismaColumns.length}`);
    console.log(`   - Missing columns: ${missingFromDB.length}`);
    console.log(`   - Extra columns: ${extraInDB.length}`);
    console.log(`   - Critical columns: ${criticalColumns.length - missingCritical.length}/${criticalColumns.length}`);
    console.log(`   - Duplicates found: ${foundDuplicates.length}`);

  } catch (error) {
    console.error('❌ Verification failed:', error);
  }
}

verifySchemaSync().catch(console.error);
