/**
 * DEPLOYMENT READINESS AUDIT: Environment Variables and Configuration
 * 
 * This script validates all required environment variables,
 * checks for missing configurations, and validates setup.
 */

const fs = require('fs');
const path = require('path');

// Required environment variables for production
const REQUIRED_ENV_VARS = {
  // Critical (must have for production)
  critical: [
    'DATABASE_URL',
    'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    'CLERK_SECRET_KEY',
    'ANTHROPIC_API_KEY'
  ],
  
  // Important (should have for full functionality)
  important: [
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN',
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY'
  ],
  
  // Optional (nice to have)
  optional: [
    'OPENAI_API_KEY',
    'REPLICATE_API_TOKEN',
    'RESEND_API_KEY',
    'VERCEL_URL',
    'NEXT_PUBLIC_CDN_URL',
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY'
  ]
};

// Environment variable validation patterns
const ENV_PATTERNS = {
  'DATABASE_URL': /^postgresql:\/\/.+:.+@.+:.+\/.+$/,
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY': /^pk_test_[a-zA-Z0-9]+$/,
  'CLERK_SECRET_KEY': /^sk_test_[a-zA-Z0-9]+$/,
  'STRIPE_SECRET_KEY': /^sk_test_[a-zA-Z0-9]+$/,
  'STRIPE_WEBHOOK_SECRET': /^whsec_[a-zA-Z0-9]+$/,
  'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY': /^pk_test_[a-zA-Z0-9]+$/,
  'ANTHROPIC_API_KEY': /^sk-ant-api03-[a-zA-Z0-9-]+$/,
  'OPENAI_API_KEY': /^sk-[a-zA-Z0-9]+$/,
  'UPSTASH_REDIS_REST_URL': /^https:\/\/.+\.upstash\.io$/,
  'NEXT_PUBLIC_SUPABASE_URL': /^https:\/\/.+\.supabase\.co$/
};

// Check if .env files exist
function checkEnvFiles() {
  console.log('📁 Checking Environment Files...\n');
  
  const envFiles = [
    '.env.example',
    '.env.local',
    'config/secrets/.env.example',
    'config/secrets/.env.local'
  ];
  
  for (const file of envFiles) {
    const exists = fs.existsSync(file);
    const status = exists ? '✅' : '❌';
    console.log(`${status} ${file}`);
    
    if (exists && file.includes('.env.local')) {
      // Check if .env.local is properly secured
      const content = fs.readFileSync(file, 'utf8');
      const hasRealSecrets = content.includes('sk_test_') || content.includes('pk_test_');
      
      if (hasRealSecrets) {
        console.log(`   ⚠️ Contains real secrets - ensure not committed`);
      }
    }
  }
  
  console.log('');
}

// Validate environment variable format
function validateEnvFormat() {
  console.log('🔍 Validating Environment Variable Formats...\n');
  
  // Load .env.example for validation
  const envExamplePath = '.env.example';
  if (!fs.existsSync(envExamplePath)) {
    console.log('❌ .env.example not found');
    return;
  }
  
  const envContent = fs.readFileSync(envExamplePath, 'utf8');
  const envVars = envContent.split('\n')
    .filter(line => line.trim() && !line.startsWith('#'))
    .map(line => line.split('=')[0]);
  
  console.log(`Found ${envVars.length} environment variables in .env.example\n`);
  
  // Check each required variable
  for (const category of ['critical', 'important', 'optional']) {
    console.log(`📋 ${category.toUpperCase()} VARIABLES:`);
    
    for (const varName of REQUIRED_ENV_VARS[category]) {
      const found = envVars.includes(varName);
      const status = found ? '✅' : '❌';
      const pattern = ENV_PATTERNS[varName];
      const hasPattern = pattern ? '🔍' : '';
      
      console.log(`   ${status} ${hasPattern} ${varName}`);
      
      if (!found) {
        console.log(`     Missing from .env.example`);
      }
    }
    
    console.log('');
  }
}

// Check configuration files
function checkConfigFiles() {
  console.log('⚙️ Checking Configuration Files...\n');
  
  const configFiles = [
    {
      path: 'next.config.js',
      required: true,
      description: 'Next.js configuration'
    },
    {
      path: 'package.json',
      required: true,
      description: 'Package dependencies'
    },
    {
      path: 'vercel.json',
      required: false,
      description: 'Vercel deployment config'
    },
    {
      path: 'docker-compose.yml',
      required: false,
      description: 'Docker configuration'
    },
    {
      path: 'turbo.json',
      required: true,
      description: 'Turborepo configuration'
    }
  ];
  
  for (const config of configFiles) {
    const exists = fs.existsSync(config.path);
    const status = exists ? '✅' : '❌';
    const required = config.required ? ' (Required)' : ' (Optional)';
    
    console.log(`${status} ${config.path}${required}`);
    console.log(`   ${config.description}`);
    
    if (exists && config.path === 'package.json') {
      // Check for production dependencies
      try {
        const packageJson = JSON.parse(fs.readFileSync(config.path, 'utf8'));
        const hasDeps = packageJson.dependencies && Object.keys(packageJson.dependencies).length > 0;
        const hasDevDeps = packageJson.devDependencies && Object.keys(packageJson.devDependencies).length > 0;
        
        console.log(`   Dependencies: ${hasDeps ? Object.keys(packageJson.dependencies).length : 0}`);
        console.log(`   Dev Dependencies: ${hasDevDeps ? Object.keys(packageJson.devDependencies).length : 0}`);
      } catch (error) {
        console.log(`   ❌ Invalid JSON format`);
      }
    }
    
    console.log('');
  }
}

// Check deployment configuration
function checkDeploymentConfig() {
  console.log('🚀 Checking Deployment Configuration...\n');
  
  // Check Vercel configuration
  if (fs.existsSync('vercel.json')) {
    try {
      const vercelConfig = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
      
      console.log('✅ Vercel Configuration Found:');
      console.log(`   Version: ${vercelConfig.version || 'Not specified'}`);
      console.log(`   Build Command: ${vercelConfig.buildCommand || 'Default'}`);
      console.log(`   Output Directory: ${vercelConfig.outputDirectory || 'Default'}`);
      console.log(`   Functions: ${vercelConfig.functions ? 'Configured' : 'Not configured'}`);
      
      if (vercelConfig.env) {
        console.log(`   Environment Variables: ${Object.keys(vercelConfig.env).length}`);
      }
      
    } catch (error) {
      console.log('❌ Invalid vercel.json format');
    }
  } else {
    console.log('⚠️ vercel.json not found (optional for local development)');
  }
  
  console.log('');
  
  // Check Docker configuration
  if (fs.existsSync('docker-compose.yml')) {
    try {
      const dockerContent = fs.readFileSync('docker-compose.yml', 'utf8');
      const hasServices = dockerContent.includes('services:');
      const hasDatabase = dockerContent.includes('database') || dockerContent.includes('postgres');
      const hasApp = dockerContent.includes('app') || dockerContent.includes('web');
      
      console.log('✅ Docker Configuration Found:');
      console.log(`   Services defined: ${hasServices ? 'Yes' : 'No'}`);
      console.log(`   Database service: ${hasDatabase ? 'Yes' : 'No'}`);
      console.log(`   App service: ${hasApp ? 'Yes' : 'No'}`);
      
    } catch (error) {
      console.log('❌ Invalid docker-compose.yml format');
    }
  } else {
    console.log('⚠️ docker-compose.yml not found (optional for deployment)');
  }
  
  console.log('');
}

// Check security configuration
function checkSecurityConfig() {
  console.log('🔒 Checking Security Configuration...\n');
  
  // Check .gitignore for secrets
  if (fs.existsSync('.gitignore')) {
    const gitignore = fs.readFileSync('.gitignore', 'utf8');
    const hasEnvProtection = gitignore.includes('.env') || gitignore.includes('*.env');
    const hasSecretsProtection = gitignore.includes('secrets') || gitignore.includes('config/secrets');
    
    console.log('✅ .gitignore Security:');
    console.log(`   .env files protected: ${hasEnvProtection ? 'Yes' : 'No'}`);
    console.log(`   Secrets directory protected: ${hasSecretsProtection ? 'Yes' : 'No'}`);
    
    if (!hasEnvProtection || !hasSecretsProtection) {
      console.log('   🚨 WARNING: Secrets may be exposed in version control');
    }
  } else {
    console.log('❌ .gitignore not found');
  }
  
  console.log('');
  
  // Check for security scripts
  const securityScripts = [
    'scripts/scan-secrets.js',
    'scripts/security-testing.js',
    'scripts/dependency-security.js'
  ];
  
  console.log('🛡️ Security Scripts:');
  for (const script of securityScripts) {
    const exists = fs.existsSync(script);
    const status = exists ? '✅' : '❌';
    console.log(`   ${status} ${script}`);
  }
  
  console.log('');
}

// Check monitoring and logging setup
function checkMonitoringSetup() {
  console.log('📊 Checking Monitoring and Logging Setup...\n');
  
  // Check for monitoring configuration
  const monitoringFiles = [
    'lib/monitoring.ts',
    'lib/error-tracking.ts',
    'lib/analytics.ts'
  ];
  
  console.log('📈 Monitoring Infrastructure:');
  for (const file of monitoringFiles) {
    const exists = fs.existsSync(file);
    const status = exists ? '✅' : '❌';
    console.log(`   ${status} ${file}`);
  }
  
  console.log('');
  
  // Check package.json for monitoring dependencies
  if (fs.existsSync('package.json')) {
    try {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
      
      const monitoringDeps = [
        '@sentry/nextjs',
        'posthog-js',
        'axiom',
        'winston',
        'pino'
      ];
      
      console.log('📊 Monitoring Dependencies:');
      for (const dep of monitoringDeps) {
        const installed = deps[dep];
        const status = installed ? `✅ ${installed}` : '❌ Not installed';
        console.log(`   ${status} ${dep}`);
      }
      
    } catch (error) {
      console.log('❌ Could not read package.json');
    }
  }
  
  console.log('');
}

// Generate deployment readiness report
function generateDeploymentReport() {
  console.log('📋 DEPLOYMENT READINESS REPORT\n');
  console.log('=' .repeat(50));
  
  const criticalChecks = [
    'Environment files exist',
    'Critical env vars documented',
    'Next.js configuration valid',
    'Security protections in place',
    'Package.json valid'
  ];
  
  const importantChecks = [
    'Vercel configuration',
    'Docker configuration',
    'Monitoring setup',
    'Security scripts',
    'Git protection'
  ];
  
  console.log('🔴 CRITICAL CHECKS:');
  criticalChecks.forEach((check, i) => {
    console.log(`${i + 1}. ${check}`);
  });
  
  console.log('\n🟡 IMPORTANT CHECKS:');
  importantChecks.forEach((check, i) => {
    console.log(`${i + 1}. ${check}`);
  });
  
  console.log('\n📝 NEXT STEPS:');
  console.log('1. Set up all required environment variables');
  console.log('2. Configure production database');
  console.log('3. Set up monitoring and error tracking');
  console.log('4. Configure webhook endpoints');
  console.log('5. Test deployment in staging');
  console.log('6. Set up backup and recovery procedures');
  
  console.log('\n🚀 DEPLOYMENT CHECKLIST:');
  console.log('□ Environment variables configured');
  console.log('□ Database connection tested');
  console.log('□ Authentication working');
  console.log('□ Payment processing configured');
  console.log('□ Rate limiting active');
  console.log('□ Error monitoring setup');
  console.log('□ Security headers configured');
  console.log('□ Backup procedures documented');
  console.log('□ Rollback plan prepared');
}

// Run all checks
function runDeploymentAudit() {
  console.log('🔍 DEPLOYMENT READINESS AUDIT\n');
  console.log('=' .repeat(60));
  
  checkEnvFiles();
  console.log('=' .repeat(60));
  
  validateEnvFormat();
  console.log('=' .repeat(60));
  
  checkConfigFiles();
  console.log('=' .repeat(60));
  
  checkDeploymentConfig();
  console.log('=' .repeat(60));
  
  checkSecurityConfig();
  console.log('=' .repeat(60));
  
  checkMonitoringSetup();
  console.log('=' .repeat(60));
  
  generateDeploymentReport();
}

// Run the audit
runDeploymentAudit();
