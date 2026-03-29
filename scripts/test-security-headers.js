#!/usr/bin/env node

const https = require('https');
const http = require('http');
const { execSync } = require('child_process');

// Try to use chalk for colored output, fallback to plain text
let chalk;
try {
  chalk = require('chalk');
} catch (e) {
  chalk = {
    red: (text) => text,
    green: (text) => text,
    yellow: (text) => text,
    blue: (text) => text,
    bold: (text) => text
  };
}

// Security headers to check
const REQUIRED_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'x-xss-protection': '1; mode=block',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  'strict-transport-security': 'max-age=31536000'
};

const CSP_HEADER = 'content-security-policy';

// Test URL (can be overridden by command line argument)
const TEST_URL = process.argv[2] || 'https://designos.app';

function checkHeaders(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    const req = protocol.request(url, (res) => {
      const headers = res.headers;
      const results = {
        url: url,
        statusCode: res.statusCode,
        headers: headers,
        issues: [],
        passed: true
      };

      // Check required headers
      Object.entries(REQUIRED_HEADERS).forEach(([header, expectedValue]) => {
        const actualValue = headers[header.toLowerCase()];
        if (!actualValue) {
          results.issues.push({
            type: 'missing',
            header: header,
            expected: expectedValue,
            actual: null
          });
          results.passed = false;
        } else if (header === 'strict-transport-security') {
          // Check HSTS requirements
          const hasMaxAge = actualValue.includes('max-age=31536000');
          const hasIncludeSubDomains = actualValue.includes('includeSubDomains');
          const hasPreload = actualValue.includes('preload');
          
          if (!hasMaxAge || !hasIncludeSubDomains) {
            results.issues.push({
              type: 'invalid',
              header: header,
              expected: 'max-age=31536000; includeSubDomains; preload',
              actual: actualValue
            });
            results.passed = false;
          }
        } else if (actualValue !== expectedValue) {
          results.issues.push({
            type: 'invalid',
            header: header,
            expected: expectedValue,
            actual: actualValue
          });
          results.passed = false;
        }
      });

      // Check CSP header
      const cspValue = headers[CSP_HEADER];
      if (!cspValue) {
        results.issues.push({
          type: 'missing',
          header: CSP_HEADER,
          expected: 'Content Security Policy required',
          actual: null
        });
        results.passed = false;
      } else {
        // Basic CSP validation
        const hasDefaultSelf = cspValue.includes("default-src 'self'");
        const hasScriptSelf = cspValue.includes("script-src 'self'");
        const hasObjectNone = cspValue.includes("object-src 'none'");
        const hasFrameAncestorsNone = cspValue.includes("frame-ancestors 'none'");
        
        if (!hasDefaultSelf || !hasScriptSelf || !hasObjectNone || !hasFrameAncestorsNone) {
          results.issues.push({
            type: 'invalid',
            header: CSP_HEADER,
            expected: 'CSP with default-src self, script-src self, object-src none, frame-ancestors none',
            actual: cspValue
          });
          results.passed = false;
        }
      }

      resolve(results);
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.setTimeout(10000, () => {
      req.abort();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

function checkSSL Labs(url) {
  console.log(chalk.blue('🔍 Running SSL Labs test...'));
  console.log(chalk.yellow('Note: This may take a few minutes'));
  
  try {
    // Extract hostname from URL
    const hostname = new URL(url).hostname;
    
    // Call SSL Labs API
    const apiUrl = `https://api.ssllabs.com/api/v3/analyze?host=${hostname}&startNew=on&all=done`;
    
    return new Promise((resolve, reject) => {
      https.get(apiUrl, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const result = JSON.parse(data);
            resolve(result);
          } catch (err) {
            reject(err);
          }
        });
      }).on('error', reject);
    });
  } catch (err) {
    return Promise.reject(err);
  }
}

async function main() {
  console.log(chalk.blue('🔒 HTTPS and Security Headers Test'));
  console.log(chalk.blue('=====================================\n'));
  
  console.log(chalk.yellow(`Testing: ${TEST_URL}\n`));
  
  try {
    // Check headers
    console.log(chalk.blue('📋 Checking security headers...'));
    const headerResults = await checkHeaders(TEST_URL);
    
    if (headerResults.passed) {
      console.log(chalk.green('✅ All security headers are properly configured!'));
    } else {
      console.log(chalk.red('❌ Security header issues found:'));
      headerResults.issues.forEach(issue => {
        console.log(chalk.red(`   ${issue.header}:`));
        console.log(chalk.red(`     Expected: ${issue.expected}`));
        console.log(chalk.red(`     Actual: ${issue.actual || 'MISSING'}`));
      });
    }
    
    console.log('');
    
    // Show all headers for reference
    console.log(chalk.blue('📄 All response headers:'));
    Object.entries(headerResults.headers).forEach(([key, value]) => {
      console.log(chalk.gray(`   ${key}: ${value}`));
    });
    
    console.log('');
    
    // SSL Labs test (optional, commented out for speed)
    /*
    try {
      const sslResults = await checkSSL(TEST_URL);
      
      if (sslResults.status === 'READY') {
        console.log(chalk.blue('🔐 SSL Labs Results:'));
        console.log(chalk.green(`   Rating: ${sslResults.endpoints[0].grade}`));
        console.log(chalk.gray(`   Protocol: ${sslResults.endpoints[0].details.protocol}`));
        console.log(chalk.gray(`   Cipher Suite: ${sslResults.endpoints[0].details.cipherSuite}`));
      } else {
        console.log(chalk.yellow(`SSL Labs status: ${sslResults.status}`));
        console.log(chalk.yellow('Check https://www.ssllabs.com/ssltest/ for detailed results'));
      }
    } catch (err) {
      console.log(chalk.yellow('SSL Labs test failed:'), err.message);
    }
    */
    
    console.log(chalk.blue('\n🔗 Additional Testing Resources:'));
    console.log(chalk.gray('   • Security Headers: https://securityheaders.com/'));
    console.log(chalk.gray('   • SSL Labs Test: https://www.ssllabs.com/ssltest/'));
    console.log(chalk.gray('   • Mozilla Observatory: https://observatory.mozilla.org/'));
    console.log(chalk.gray('   • CSP Evaluator: https://csp-evaluator.withgoogle.com/'));
    
    process.exit(headerResults.passed ? 0 : 1);
    
  } catch (error) {
    console.error(chalk.red('❌ Test failed:'), error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
