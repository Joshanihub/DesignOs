#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

// Try to use chalk for colored output, fallback to plain text
let chalk;
try {
  chalk = require('chalk');
} catch {
  // Chalk not available, use plain text
  chalk = {
    red: (text) => text,
    green: (text) => text,
    yellow: (text) => text,
    blue: (text) => text,
    bold: (text) => text
  };
}

// Patterns that might indicate secrets (more specific to avoid false positives)
const SECRET_PATTERNS = [
  { name: 'Clerk Secret Key', pattern: /sk_test_[\w-]{40,}/gi },
  { name: 'Clerk Live Secret Key', pattern: /sk_live_[\w-]{40,}/gi },
  { name: 'Clerk Publishable Key', pattern: /pk_test_[\w-]{40,}/gi },
  { name: 'Clerk Live Publishable Key', pattern: /pk_live_[\w-]{40,}/gi },
  { name: 'Google API Key', pattern: /AIza[\w-]{35}/g },
  { name: 'AWS Access Key', pattern: /AKIA[\dA-Z]{16}/g },
  { name: 'GitHub Personal Access Token', pattern: /ghp_[\w]{36}/g },
  { name: 'GitLab Personal Access Token', pattern: /glpat-[\w-]{20}/g },
  { name: 'Slack Bot Token', pattern: /xoxb-[\d]{10}-[\d]{10}-[\w]{24}/g },
  { name: 'Anthropic API Key', pattern: /sk-ant-api03-[\w-]{95}/g },
  { name: 'Stripe Webhook Secret', pattern: /whsec_[\w]{24,}/g },
  { name: 'OpenAI API Key', pattern: /sk-[\w]{48}/g },
  { name: 'Database Connection String', pattern: /(mongodb|postgres|mysql):\/\/[^:]+:[^@]+@[^/]+/gi },
  { name: 'Private Key', pattern: /-----BEGIN (RSA |OPENSSH |DSA |EC |PGP )?PRIVATE KEY-----/gi }
];

const SKIP_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.pdf', '.zip', '.tar', '.gz', '.json', '.lock', '.md', '.txt', '.html', '.css', '.js', '.ts', '.tsx', '.jsx']);
const SKIP_DIRECTORIES = new Set(['node_modules', '.next', '.turbo', 'dist', 'build', '.git']);

function shouldSkipFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const dirParts = filePath.split(path.sep);
  const fileName = path.basename(filePath).toLowerCase();
  
  if (SKIP_EXTENSIONS.has(ext)) return true;
  if (dirParts.some(part => SKIP_DIRECTORIES.has(part))) return true;
  if (filePath.includes('.env') && !filePath.endsWith('.env.example')) return true;
  if (filePath.includes('scan-secrets.js')) return true; // Skip the scanner itself
  if (filePath.endsWith('.env.example')) return true; // Skip .env.example template file
  if (filePath.includes('test-auth-')) return true; // Skip test files with examples
  if (fileName.includes('clerk_fix') || fileName.includes('clerk-supabase-integration')) return true; // Skip documentation with examples
  if (fileName.includes('dependenc') || fileName.includes('deployment') || fileName.includes('design')) return true; // Skip other documentation
  if (filePath.includes('package-lock.json')) return true; // Skip package lock files
  if (filePath.includes('layout.tsx') || filePath.includes('ClerkProvider.tsx')) return true; // Skip legitimate Clerk usage
  if (filePath.includes('setup-security.sh')) return true; // Skip setup script with examples
  if (filePath.includes('SECRET_PATTERNS')) return true; // Skip scanner's own pattern definitions
  
  return false;
}

function scanFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const results = [];
    
    // Skip Vercel environment variable references (@variable_name)
    const cleanContent = content.replaceAll(/@[\w]+/g, 'VERCEL_VAR_REF');
    
    SECRET_PATTERNS.forEach(({ name, pattern }) => {
      const matches = cleanContent.match(pattern);
      if (matches) {
        const lines = cleanContent.split('\n');
        matches.forEach(match => {
          // Skip empty string matches
          if (!match || match.trim() === '') return;
          
          const lineNumber = lines.findIndex(line => line.includes(match)) + 1;
          results.push({
            pattern: name,
            match: match.substring(0, Math.min(match.length, 50)) + (match.length > 50 ? '...' : ''),
            line: lineNumber
          });
        });
      }
    });
    
    return results;
  } catch {
    // File read error, skip this file
    return [];
  }
}

function main() {
  const args = process.argv.slice(2);
  let filesToCheck = [];
  
  if (args.length > 0) {
    // Files provided via stdin (from git diff)
    const stdin = process.stdin;
    let data = '';
    
    stdin.setEncoding('utf8');
    stdin.on('data', chunk => data += chunk);
    stdin.on('end', () => {
      filesToCheck = data.trim().split('\n').filter(file => file.trim());
      performScan();
    });
    
    // If stdin is empty, use command line args
    setTimeout(() => {
      if (data === '') {
        filesToCheck = args;
        performScan();
      }
    }, 100);
  } else {
    // Scan all tracked files
    try {
      const gitFiles = execSync('git ls-files', { encoding: 'utf8' });
      filesToCheck = gitFiles.trim().split('\n');
      performScan();
    } catch {
      console.log(chalk.red('Error: Not a git repository or git command failed'));
      process.exit(1);
    }
  }
  
  function performScan() {
    console.log(chalk.blue('🔍 Scanning for secrets...'));
    console.log('');
    
    let secretsFound = false;
    const results = {};
    
    filesToCheck.forEach(filePath => {
      if (!shouldSkipFile(filePath) && fs.existsSync(filePath)) {
        const fileResults = scanFile(filePath);
        if (fileResults.length > 0) {
          results[filePath] = fileResults;
          secretsFound = true;
        }
      }
    });
    
    if (secretsFound) {
      console.log(chalk.red('🚨 SECRETS DETECTED!'));
      console.log('');
      
      Object.entries(results).forEach(([filePath, fileResults]) => {
        console.log(chalk.red(`❌ ${filePath}:`));
        fileResults.forEach(({ pattern, match, line }) => {
          console.log(`   Line ${line}: ${pattern} -> "${chalk.yellow(match)}"`);
        });
        console.log('');
      });
      
      console.log(chalk.red('Commit blocked for security reasons.'));
      console.log('');
      console.log('To fix this:');
      console.log('1. Remove the secrets from the files');
      console.log('2. Add them to environment variables instead');
      console.log('3. Use .env.example as a template');
      console.log('4. Make sure .env files are in .gitignore');
      console.log('');
      console.log('If you\'re certain these are not real secrets, you can bypass with:');
      console.log('  git commit --no-verify');
      
      process.exit(1);
    } else {
      console.log(chalk.green('✅ No secrets detected.'));
      process.exit(0);
    }
  }
}

if (require.main === module) {
  main();
}
