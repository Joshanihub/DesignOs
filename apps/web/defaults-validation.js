/**
 * PRODUCTION-SAFE DEFAULTS AND FALLBACKS VALIDATION
 * 
 * This script validates that the application has proper defaults,
 * fallbacks, and safe configurations for production deployment.
 */

const fs = require('fs');

// Check environment variable defaults
function checkEnvironmentDefaults() {
  console.log('🔧 Checking Environment Variable Defaults...\n');
  
  // Check for default values in configuration
  const configFiles = [
    'next.config.js',
    'src/lib/config.ts',
    'src/lib/constants.ts'
  ];
  
  for (const file of configFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for default values
        const hasDefaults = content.includes('default:') || content.includes('defaultValue');
        const hasFallbacks = content.includes('fallback') || content.includes('||');
        const hasEnvVars = content.includes('process.env');
        const hasValidation = content.includes('typeof') || content.includes('!== null');
        
        console.log(`   Default values: ${hasDefaults ? 'Yes' : 'No'}`);
        console.log(`   Fallback values: ${hasFallbacks ? 'Yes' : 'No'}`);
        console.log(`   Environment vars: ${hasEnvVars ? 'Yes' : 'No'}`);
        console.log(`   Validation: ${hasValidation ? 'Yes' : 'No'}`);
        
        // Check for unsafe defaults
        const unsafePatterns = [
          /password\s*=\s*['"`][^'"]*['"`]/,
          /secret\s*=\s*['"`][^'"]*['"`]/,
          /key\s*=\s*['"`][^'"]*['"`]/,
          /token\s*=\s*['"`][^'"]*['"`]/
        ];
        
        let unsafeFound = false;
        for (const pattern of unsafePatterns) {
          if (pattern.test(content)) {
            unsafeFound = true;
            break;
          }
        }
        
        console.log(`   Unsafe defaults: ${unsafeFound ? '🚨 Found' : '✅ None detected'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check API configuration defaults
function checkApiDefaults() {
  console.log('🌐 Checking API Configuration Defaults...\n');
  
  // Check API route configurations
  const apiRoutes = [
    'src/app/api/projects/route.ts',
    'src/app/api/ai/generate/route.ts',
    'src/app/api/user/onboarding/route.ts'
  ];
  
  for (const route of apiRoutes) {
    if (fs.existsSync(route)) {
      console.log(`📄 ${route}:`);
      
      try {
        const content = fs.readFileSync(route, 'utf8');
        
        // Check for safe defaults
        const hasPagination = content.includes('limit') || content.includes('page');
        const hasValidation = content.includes('zod') || content.includes('schema');
        const hasErrorHandling = content.includes('try') && content.includes('catch');
        const hasRateLimiting = content.includes('rateLimit') || content.includes('limit');
        
        console.log(`   Pagination defaults: ${hasPagination ? 'Yes' : 'No'}`);
        console.log(`   Input validation: ${hasValidation ? 'Yes' : 'No'}`);
        console.log(`   Error handling: ${hasErrorHandling ? 'Yes' : 'No'}`);
        console.log(`   Rate limiting: ${hasRateLimiting ? 'Yes' : 'No'}`);
        
        // Check for safe default values
        const safeDefaults = [
          /limit:\s*\d+/,
          /page:\s*\d+/,
          /maxAge:\s*\d+/,
          /timeout:\s*\d+/
        ];
        
        let defaultsFound = 0;
        for (const pattern of safeDefaults) {
          if (pattern.test(content)) {
            defaultsFound++;
          }
        }
        
        console.log(`   Safe defaults found: ${defaultsFound}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check database connection defaults
function checkDatabaseDefaults() {
  console.log('🗄️ Checking Database Connection Defaults...\n');
  
  // Check database configuration
  const dbFiles = [
    'prisma/schema.prisma',
    'src/lib/db.ts',
    'packages/db/prisma/schema.prisma'
  ];
  
  for (const file of dbFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for database configuration
        const hasConnectionPool = content.includes('connection_limit') || content.includes('pool');
        const hasTimeout = content.includes('timeout') || content.includes('connectTimeout');
        const hasRetry = content.includes('retry') || content.includes('retries');
        const hasSSL = content.includes('ssl') || content.includes('sslmode');
        
        console.log(`   Connection pooling: ${hasConnectionPool ? 'Yes' : 'No'}`);
        console.log(`   Timeout configuration: ${hasTimeout ? 'Yes' : 'No'}`);
        console.log(`   Retry logic: ${hasRetry ? 'Yes' : 'No'}`);
        console.log(`   SSL configuration: ${hasSSL ? 'Yes' : 'No'}`);
        
        // Check for safe database defaults
        const safeDbDefaults = [
          /connection_limit:\s*\d+/,
          /pool_timeout:\s*\d+/,
          /connect_timeout:\s*\d+/,
          /statement_timeout:\s*\d+/
        ];
        
        let dbDefaultsFound = 0;
        for (const pattern of safeDbDefaults) {
          if (pattern.test(content)) {
            dbDefaultsFound++;
          }
        }
        
        console.log(`   Safe DB defaults: ${dbDefaultsFound}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check caching defaults
function checkCachingDefaults() {
  console.log('💾 Checking Caching Defaults...\n');
  
  // Check caching configuration
  const cacheFiles = [
    'src/lib/cache.ts',
    'src/lib/cache-service.ts',
    'src/lib/redis.ts'
  ];
  
  for (const file of cacheFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for caching configuration
        const hasTTL = content.includes('ttl') || content.includes('maxAge');
        const hasFallback = content.includes('fallback') || content.includes('cache miss');
        const hasValidation = content.includes('validate') || content.includes('sanitiz');
        const hasEncryption = content.includes('encrypt') || content.includes('secure');
        
        console.log(`   TTL configuration: ${hasTTL ? 'Yes' : 'No'}`);
        console.log(`   Cache fallback: ${hasFallback ? 'Yes' : 'No'}`);
        console.log(`   Data validation: ${hasValidation ? 'Yes' : 'No'}`);
        console.log(`   Encryption: ${hasEncryption ? 'Yes' : 'No'}`);
        
        // Check for safe cache defaults
        const safeCacheDefaults = [
          /ttl:\s*\d+/,
          /maxAge:\s*\d+/,
          /defaultTTL:\s*\d+/,
          /cacheTimeout:\s*\d+/
        ];
        
        let cacheDefaultsFound = 0;
        for (const pattern of safeCacheDefaults) {
          if (pattern.test(content)) {
            cacheDefaultsFound++;
          }
        }
        
        console.log(`   Safe cache defaults: ${cacheDefaultsFound}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check security defaults
function checkSecurityDefaults() {
  console.log('🔒 Checking Security Defaults...\n');
  
  // Check security configuration
  const securityFiles = [
    'src/lib/security.ts',
    'src/lib/api/middleware.ts',
    'src/lib/rate-limiter.ts'
  ];
  
  for (const file of securityFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for security defaults
        const hasRateLimiting = content.includes('rateLimit') || content.includes('maxRequests');
        const hasValidation = content.includes('validate') || content.includes('sanitize');
        const hasEncryption = content.includes('encrypt') || content.includes('hash');
        const hasCSRF = content.includes('csrf') || content.includes('xsrf');
        
        console.log(`   Rate limiting: ${hasRateLimiting ? 'Yes' : 'No'}`);
        console.log(`   Input validation: ${hasValidation ? 'Yes' : 'No'}`);
        console.log(`   Encryption: ${hasEncryption ? 'Yes' : 'No'}`);
        console.log(`   CSRF protection: ${hasCSRF ? 'Yes' : 'No'}`);
        
        // Check for safe security defaults
        const safeSecurityDefaults = [
          /maxRequests:\s*\d+/,
          /rateLimit:\s*\d+/,
          /timeout:\s*\d+/,
          /maxAge:\s*\d+/
        ];
        
        let securityDefaultsFound = 0;
        for (const pattern of safeSecurityDefaults) {
          if (pattern.test(content)) {
            securityDefaultsFound++;
          }
        }
        
        console.log(`   Safe security defaults: ${securityDefaultsFound}`);
        
        // Check for unsafe patterns
        const unsafePatterns = [
          /password\s*=\s*['"`][^'"]*['"`]/,
          /secret\s*=\s*['"`][^'"]*['"`]/,
          /key\s*=\s*['"`][^'"]*['"`]/,
          /token\s*=\s*['"`][^'"]*['"`]/
        ];
        
        let unsafeFound = false;
        for (const pattern of unsafePatterns) {
          if (pattern.test(content)) {
            unsafeFound = true;
            break;
          }
        }
        
        console.log(`   Unsafe patterns: ${unsafeFound ? '🚨 Found' : '✅ None detected'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check UI/UX defaults
function checkUIDefaults() {
  console.log('🎨 Checking UI/UX Defaults...\n');
  
  // Check component defaults
  const componentFiles = [
    'src/components/ui/button.tsx',
    'src/components/ui/input.tsx',
    'src/components/ui/card.tsx'
  ];
  
  for (const file of componentFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for UI defaults
        const hasDefaultProps = content.includes('defaultProps') || content.includes('default:');
        const hasFallback = content.includes('fallback') || content.includes('||');
        const hasLoading = content.includes('loading') || content.includes('isLoading');
        const hasDisabled = content.includes('disabled') || content.includes('isDisabled');
        
        console.log(`   Default props: ${hasDefaultProps ? 'Yes' : 'No'}`);
        console.log(`   Fallback values: ${hasFallback ? 'Yes' : 'No'}`);
        console.log(`   Loading states: ${hasLoading ? 'Yes' : 'No'}`);
        console.log(`   Disabled states: ${hasDisabled ? 'Yes' : 'No'}`);
        
        // Check for accessibility defaults
        const hasAria = content.includes('aria-') || content.includes('ariaLabel');
        const hasTabIndex = content.includes('tabIndex');
        const hasRole = content.includes('role=');
        
        console.log(`   ARIA attributes: ${hasAria ? 'Yes' : 'No'}`);
        console.log(`   Tab index: ${hasTabIndex ? 'Yes' : 'No'}`);
        console.log(`   Role attributes: ${hasRole ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Check error handling defaults
function checkErrorHandlingDefaults() {
  console.log('🚨 Checking Error Handling Defaults...\n');
  
  // Check error handling in API routes
  const apiRouteFiles = [
    'src/app/api/projects/route.ts',
    'src/app/api/ai/generate/route.ts',
    'src/app/api/user/onboarding/route.ts'
  ];
  
  for (const file of apiRouteFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for error handling patterns
        const hasTryCatch = content.includes('try') && content.includes('catch');
        const hasErrorStatus = content.includes('status:') && content.includes('500');
        const hasErrorResponse = content.includes('error:') && content.includes('message');
        const hasFinally = content.includes('finally');
        
        console.log(`   Try-catch blocks: ${hasTryCatch ? 'Yes' : 'No'}`);
        console.log(`   Error status codes: ${hasErrorStatus ? 'Yes' : 'No'}`);
        console.log(`   Error responses: ${hasErrorResponse ? 'Yes' : 'No'}`);
        console.log(`   Finally blocks: ${hasFinally ? 'Yes' : 'No'}`);
        
        // Check for safe error defaults
        const safeErrorDefaults = [
          /status:\s*500/,
          /error:\s*['"`][^'"]*['"`]/,
          /message:\s*['"`][^'"]*['"`]/,
          /code:\s*['"`][^'"]*['"`]/
        ];
        
        let errorDefaultsFound = 0;
        for (const pattern of safeErrorDefaults) {
          if (pattern.test(content)) {
            errorDefaultsFound++;
          }
        }
        
        console.log(`   Safe error defaults: ${errorDefaultsFound}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
}

// Generate production defaults checklist
function generateDefaultsChecklist() {
  console.log('📋 PRODUCTION-SAFE DEFAULTS CHECKLIST\n');
  console.log('=' .repeat(50));
  
  console.log('🔧 ENVIRONMENT VARIABLES:');
  console.log('□ All required env vars have defaults');
  console.log('□ No hardcoded secrets in defaults');
  console.log('□ Environment-specific defaults');
  console.log('□ Validation for missing env vars');
  console.log('□ Fallback values for optional vars');
  
  console.log('\n🗄️ DATABASE:');
  console.log('□ Connection pooling configured');
  console.log('□ Query timeouts set');
  console.log('□ Retry logic implemented');
  console.log('□ SSL/TLS enforced');
  console.log('□ Safe connection limits');
  
  console.log('\n💾 CACHING:');
  console.log('□ TTL values configured');
  console.log('□ Cache fallbacks implemented');
  console.log('□ Cache invalidation logic');
  console.log('□ Data validation before cache');
  console.log('□ Encryption for sensitive data');
  
  console.log('\n🔒 SECURITY:');
  console.log('□ Rate limiting with safe defaults');
  console.log('□ Input validation with schemas');
  console.log('□ Encryption for sensitive data');
  console.log('□ CSRF protection enabled');
  console.log('□ Secure cookie defaults');
  
  console.log('\n🌐 API:');
  console.log('□ Pagination with safe limits');
  console.log('□ Input validation for all endpoints');
  console.log('□ Rate limiting per endpoint');
  console.log('□ Error responses with safe messages');
  console.log('□ Timeout configurations');
  
  console.log('\n🎨 UI/UX:');
  console.log('□ Default props for all components');
  console.log('□ Loading states for async operations');
  console.log('□ Disabled states for form submission');
  console.log('□ Fallback content for errors');
  console.log('□ Accessibility attributes by default');
  
  console.log('\n🚨 ERROR HANDLING:');
  console.log('□ Try-catch blocks for risky operations');
  console.log('□ Safe error status codes');
  console.log('□ Generic error messages');
  console.log('□ Error logging without sensitive data');
  console.log('□ Graceful degradation');
  
  console.log('\n📊 MONITORING:');
  console.log('□ Default monitoring levels');
  console.log('□ Performance monitoring defaults');
  console.log('□ Error tracking with context');
  console.log('□ Health check endpoints');
  console.log('□ Alerting thresholds');
  
  console.log('\n🔧 CONFIGURATION:');
  console.log('□ Production-safe default values');
  console.log('□ Environment-specific configs');
  console.log('□ Feature flags with defaults');
  console.log('□ Service discovery with fallbacks');
  console.log('□ External service timeouts');
}

// Run all defaults validation
function runDefaultsValidation() {
  console.log('🔧 PRODUCTION-SAFE DEFAULTS AND FALLBACKS VALIDATION\n');
  console.log('=' .repeat(60));
  
  checkEnvironmentDefaults();
  console.log('=' .repeat(60));
  
  checkApiDefaults();
  console.log('=' .repeat(60));
  
  checkDatabaseDefaults();
  console.log('=' .repeat(60));
  
  checkCachingDefaults();
  console.log('=' .repeat(60));
  
  checkSecurityDefaults();
  console.log('=' .repeat(60));
  
  checkUIDefaults();
  console.log('=' .repeat(60));
  
  checkErrorHandlingDefaults();
  console.log('=' .repeat(60));
  
  generateDefaultsChecklist();
  
  console.log('🏁 Production defaults validation completed');
  console.log('\n📝 RECOMMENDATIONS:');
  console.log('1. Implement all missing safe defaults');
  console.log('2. Add environment variable validation');
  console.log('3. Configure database connection pooling');
  console.log('4. Set up comprehensive error handling');
  console.log('5. Implement monitoring and alerting');
  console.log('6. Test all fallback mechanisms');
}

// Run validation
if (typeof window === 'undefined') {
  runDefaultsValidation();
} else {
  console.log('Run this script with Node.js: node defaults-validation.js');
}
