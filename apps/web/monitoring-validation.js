/**
 * MONITORING AND ERROR TRACKING VALIDATION
 * 
 * This script validates monitoring setup, error tracking configuration,
 * and observability features for production deployment.
 */

const fs = require('fs');

// Check monitoring infrastructure
function checkMonitoringInfrastructure() {
  console.log('📊 Checking Monitoring Infrastructure...\n');
  
  const monitoringFiles = [
    {
      path: 'src/lib/monitoring/sentry.ts',
      description: 'Sentry error tracking',
      critical: true
    },
    {
      path: 'src/lib/monitoring/analytics.ts',
      description: 'Analytics tracking',
      critical: false
    },
    {
      path: 'src/lib/monitoring/performance.ts',
      description: 'Performance monitoring',
      critical: false
    },
    {
      path: 'src/lib/monitoring/health.ts',
      description: 'Health check endpoints',
      critical: false
    }
  ];
  
  for (const file of monitoringFiles) {
    const exists = fs.existsSync(file.path);
    const status = exists ? '✅' : '❌';
    const critical = file.critical ? ' (Critical)' : ' (Optional)';
    
    console.log(`${status} ${file.path}${critical}`);
    console.log(`   ${file.description}`);
    
    if (exists) {
      try {
        const content = fs.readFileSync(file.path, 'utf8');
        
        // Check for Sentry DSN configuration
        if (file.path.includes('sentry.ts')) {
          const hasDSN = content.includes('NEXT_PUBLIC_SENTRY_DSN');
          const hasInit = content.includes('Sentry.init');
          const hasCapture = content.includes('captureException');
          
          console.log(`   Sentry DSN: ${hasDSN ? 'Configured' : 'Missing'}`);
          console.log(`   Sentry.init: ${hasInit ? 'Called' : 'Missing'}`);
          console.log(`   Error capture: ${hasCapture ? 'Implemented' : 'Missing'}`);
        }
        
        // Check for analytics configuration
        if (file.path.includes('analytics.ts')) {
          const hasPostHog = content.includes('posthog-js');
          const hasInit = content.includes('init');
          
          console.log(`   PostHog: ${hasPostHog ? 'Configured' : 'Missing'}`);
          console.log(`   Analytics.init: ${hasInit ? 'Called' : 'Missing'}`);
        }
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
    }
    
    console.log('');
  }
}

// Check monitoring dependencies
function checkMonitoringDependencies() {
  console.log('📦 Checking Monitoring Dependencies...\n');
  
  if (!fs.existsSync('package.json')) {
    console.log('❌ package.json not found');
    return;
  }
  
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };
    
    const monitoringDeps = [
      { name: '@sentry/nextjs', description: 'Sentry error tracking', critical: true },
      { name: '@sentry/tracing', description: 'Sentry performance tracing', critical: false },
      { name: 'posthog-js', description: 'PostHog analytics', critical: false },
      { name: 'posthog-node', description: 'PostHog server-side', critical: false },
      { name: 'axiom', description: 'Axiom logging', critical: false },
      { name: 'winston', description: 'Winston logging', critical: false },
      { name: 'pino', description: 'Pino logging', critical: false },
      { name: '@vercel/analytics', description: 'Vercel analytics', critical: false }
    ];
    
    for (const dep of monitoringDeps) {
      const installed = allDeps[dep.name];
      const version = installed ? installed : 'Not installed';
      const status = installed ? '✅' : '❌';
      const critical = dep.critical ? ' (Critical)' : ' (Optional)';
      
      console.log(`${status} ${dep.name}${critical}`);
      console.log(`   ${dep.description}: ${version}`);
    }
    
  } catch (error) {
    console.log('❌ Error reading package.json');
  }
  
  console.log('');
}

// Check error handling implementation
function checkErrorHandling() {
  console.log('🚨 Checking Error Handling Implementation...\n');
  
  // Check for custom error classes
  const errorFiles = [
    'src/lib/errors.ts',
    'src/lib/monitoring/sentry.ts',
    'src/lib/api/middleware.ts'
  ];
  
  for (const file of errorFiles) {
    if (fs.existsSync(file)) {
      console.log(`📄 ${file}:`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for error classes
        const hasErrorClass = content.includes('class.*Error');
        const hasCaptureError = content.includes('captureError');
        const hasTryCatch = content.includes('try') && content.includes('catch');
        const hasThrow = content.includes('throw new');
        
        console.log(`   Custom error class: ${hasErrorClass ? 'Yes' : 'No'}`);
        console.log(`   Error capture: ${hasCaptureError ? 'Yes' : 'No'}`);
        console.log(`   Try-catch blocks: ${hasTryCatch ? 'Yes' : 'No'}`);
        console.log(`   Throw statements: ${hasThrow ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
  
  // Check API routes for error handling
  const apiRoutes = [
    'src/app/api/projects/route.ts',
    'src/app/api/ai/generate/route.ts',
    'src/app/api/user/onboarding/route.ts'
  ];
  
  console.log('🔍 API Route Error Handling:');
  for (const route of apiRoutes) {
    if (fs.existsSync(route)) {
      try {
        const content = fs.readFileSync(route, 'utf8');
        const hasErrorHandling = content.includes('try') && content.includes('catch');
        const hasErrorResponse = content.includes('NextResponse.json') && content.includes('error');
        const hasStatusCode = content.includes('status:');
        
        console.log(`   ${route}:`);
        console.log(`     Error handling: ${hasErrorHandling ? 'Yes' : 'No'}`);
        console.log(`     Error responses: ${hasErrorResponse ? 'Yes' : 'No'}`);
        console.log(`     Status codes: ${hasStatusCode ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading ${route}: ${error.message}`);
      }
    }
  }
  
  console.log('');
}

// Check health endpoints
function checkHealthEndpoints() {
  console.log('🏥 Checking Health Endpoints...\n');
  
  const healthEndpoints = [
    '/api/health',
    '/api/health/db',
    '/api/health/cache',
    '/api/monitoring/status'
  ];
  
  for (const endpoint of healthEndpoints) {
    const filePath = endpoint.replace('/api/', 'src/app/api/').replace('/', '/') + '/route.ts';
    
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${endpoint} - Endpoint exists`);
      
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        const hasHealthCheck = content.includes('health') || content.includes('status');
        const hasDatabaseCheck = content.includes('database') || content.includes('db');
        const hasCacheCheck = content.includes('cache') || content.includes('redis');
        
        console.log(`   Health check: ${hasHealthCheck ? 'Yes' : 'No'}`);
        console.log(`   Database check: ${hasDatabaseCheck ? 'Yes' : 'No'}`);
        console.log(`   Cache check: ${hasCacheCheck ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
    } else {
      console.log(`❌ ${endpoint} - Endpoint not found`);
    }
    
    console.log('');
  }
}

// Check logging configuration
function checkLoggingConfiguration() {
  console.log('📝 Checking Logging Configuration...\n');
  
  // Check for logging configuration files
  const loggingFiles = [
    'src/lib/logger.ts',
    'src/lib/logging.ts',
    'src/lib/monitoring/logger.ts'
  ];
  
  for (const file of loggingFiles) {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file} - Logging configuration found`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for logging levels
        const hasLevels = content.includes('error') || content.includes('warn') || content.includes('info');
        const hasStructured = content.includes('json') || content.includes('structured');
        const hasConsole = content.includes('console.log') || content.includes('console.error');
        
        console.log(`   Logging levels: ${hasLevels ? 'Yes' : 'No'}`);
        console.log(`   Structured logging: ${hasStructured ? 'Yes' : 'No'}`);
        console.log(`   Console logging: ${hasConsole ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
  
  // Check for console.log usage (should be minimized in production)
  console.log('🔍 Console Usage Analysis:');
  
  const srcDir = 'src';
  if (fs.existsSync(srcDir)) {
    const consoleLogCount = countConsoleLogs(srcDir);
    console.log(`   Console.log occurrences: ${consoleLogCount}`);
    
    if (consoleLogCount > 50) {
      console.log(`   ⚠️ High number of console.log statements - consider using proper logging`);
    } else if (consoleLogCount > 10) {
      console.log(`   ⚠️ Moderate number of console.log statements - review for production`);
    } else {
      console.log(`   ✅ Reasonable number of console.log statements`);
    }
  }
  
  console.log('');
}

// Count console.log occurrences
function countConsoleLogs(dir) {
  let count = 0;
  
  function traverseDirectory(currentDir) {
    const files = fs.readdirSync(currentDir);
    
    for (const file of files) {
      const filePath = path.join(currentDir, file);
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory() && !file.includes('node_modules') && !file.startsWith('.')) {
        traverseDirectory(filePath);
      } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
        try {
          const content = fs.readFileSync(filePath, 'utf8');
          const matches = content.match(/console\.(log|error|warn|info|debug)/g);
          count += matches ? matches.length : 0;
        } catch (error) {
          // Skip files that can't be read
        }
      }
    }
  }
  
  try {
    traverseDirectory(dir);
  } catch (error) {
    // Handle directory traversal errors
  }
  
  return count;
}

// Check performance monitoring
function checkPerformanceMonitoring() {
  console.log('⚡ Checking Performance Monitoring...\n');
  
  // Check for performance monitoring setup
  const perfFiles = [
    'src/lib/monitoring/performance.ts',
    'src/lib/performance.ts',
    'src/hooks/use-performance.ts'
  ];
  
  for (const file of perfFiles) {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file} - Performance monitoring found`);
      
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        const hasMetrics = content.includes('metrics') || content.includes('performance');
        const hasTiming = content.includes('performance') || content.includes('timing');
        const hasObserver = content.includes('PerformanceObserver') || content.includes('observer');
        
        console.log(`   Metrics collection: ${hasMetrics ? 'Yes' : 'No'}`);
        console.log(`   Timing measurement: ${hasTiming ? 'Yes' : 'No'}`);
        console.log(`   Performance observers: ${hasObserver ? 'Yes' : 'No'}`);
        
      } catch (error) {
        console.log(`   ❌ Error reading file: ${error.message}`);
      }
      
      console.log('');
    }
  }
  
  // Check for Web Vitals monitoring
  console.log('🌐 Web Vitals Monitoring:');
  
  const webVitalsDeps = [
    'web-vitals',
    '@vercel/analytics',
    'next-axiom'
  ];
  
  if (fs.existsSync('package.json')) {
    try {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };
      
      for (const dep of webVitalsDeps) {
        const installed = allDeps[dep];
        console.log(`   ${dep}: ${installed ? '✅ Installed' : '❌ Not installed'}`);
      }
      
    } catch (error) {
      console.log('   ❌ Error reading package.json');
    }
  }
  
  console.log('');
}

// Generate monitoring setup checklist
function generateMonitoringChecklist() {
  console.log('📋 MONITORING SETUP CHECKLIST\n');
  console.log('=' .repeat(50));
  
  console.log('🔧 CONFIGURATION:');
  console.log('□ Sentry DSN configured');
  console.log('□ Sentry environment set');
  console.log('□ Error tracking enabled');
  console.log('□ Performance monitoring enabled');
  console.log('□ Analytics tracking configured');
  
  console.log('\n📊 ERROR TRACKING:');
  console.log('□ Custom error classes implemented');
  console.log('□ Error boundaries in React components');
  console.log('□ API error handling');
  console.log('□ Client-side error capture');
  console.log('□ Server-side error capture');
  
  console.log('\n⚡ PERFORMANCE MONITORING:');
  console.log('□ Web Vitals tracking');
  console.log('□ API response time monitoring');
  console.log('□ Database query performance');
  console.log('□ Page load performance');
  console.log('□ User interaction metrics');
  
  console.log('\n🏥 HEALTH CHECKS:');
  console.log('□ Application health endpoint');
  console.log('□ Database connectivity check');
  console.log('□ Cache status check');
  console.log('□ External service status');
  console.log('□ Resource utilization monitoring');
  
  console.log('\n📝 LOGGING:');
  console.log('□ Structured logging implemented');
  console.log('□ Log levels configured');
  console.log('□ Log aggregation setup');
  console.log('□ Sensitive data filtering');
  console.log('□ Log rotation configured');
  
  console.log('\n📈 ANALYTICS:');
  console.log('□ User behavior tracking');
  console.log('□ Feature usage analytics');
  console.log('□ Performance analytics');
  console.log('□ Error analytics');
  console.log('□ Business metrics tracking');
  
  console.log('\n🚨 ALERTING:');
  console.log('□ Error alerting configured');
  console.log('□ Performance threshold alerts');
  console.log('□ Uptime monitoring');
  console.log('□ Database performance alerts');
  console.log('□ Security incident alerts');
}

// Run all monitoring checks
function runMonitoringValidation() {
  console.log('📊 MONITORING AND ERROR TRACKING VALIDATION\n');
  console.log('=' .repeat(60));
  
  checkMonitoringInfrastructure();
  console.log('=' .repeat(60));
  
  checkMonitoringDependencies();
  console.log('=' .repeat(60));
  
  checkErrorHandling();
  console.log('=' .repeat(60));
  
  checkHealthEndpoints();
  console.log('=' .repeat(60));
  
  checkLoggingConfiguration();
  console.log('=' .repeat(60));
  
  checkPerformanceMonitoring();
  console.log('=' .repeat(60));
  
  generateMonitoringChecklist();
  
  console.log('🏁 Monitoring validation completed');
  console.log('\n📝 RECOMMENDATIONS:');
  console.log('1. Configure Sentry DSN for production');
  console.log('2. Implement comprehensive error boundaries');
  console.log('3. Set up performance monitoring');
  console.log('4. Configure health check endpoints');
  console.log('5. Set up alerting and notifications');
  console.log('6. Implement log aggregation');
}

// Run validation
if (typeof window === 'undefined') {
  runMonitoringValidation();
} else {
  console.log('Run this script with Node.js: node monitoring-validation.js');
}
