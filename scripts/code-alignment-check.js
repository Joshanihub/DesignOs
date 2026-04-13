const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Database column mapping based on diagnostic results
const COLUMN_MAPPING = {
  // Users table
  users: {
    'authProvider': 'authprovider',
    'emailVerified': 'emailverified',
    'aiGenerationsUsed': 'aigenerationsused',
    'aiGenerationsLimit': 'aigenerationslimit',
    'createdAt': 'createdat',
    'updatedAt': 'updatedat'
  },
  
  // Social accounts table
  social_accounts: {
    'userId': 'user_id',
    'providerUserId': 'provideruserid',
    'providerEmail': 'provideremail',
    'providerData': 'providerdata',
    'createdAt': 'created_at',
    'updatedAt': 'updated_at'
  },
  
  // User sessions table
  user_sessions: {
    'userId': 'user_id',
    'tokenHash': 'token_hash',
    'refreshTokenHash': 'refresh_token_hash',
    'deviceFingerprint': 'device_fingerprint',
    'ipAddress': 'ip_address',
    'userAgent': 'user_agent',
    'expiresAt': 'expires_at',
    'createdAt': 'created_at'
  },
  
  // Projects table
  projects: {
    'htmlContent': 'htmlcontent',
    'cssContent': 'csscontent',
    'jsContent': 'jscontent',
    'componentTree': 'componenttree',
    'designTokens': 'designtokens',
    'isPublished': 'ispublished',
    'publishedSlug': 'publishedslug',
    'userId': 'userid',
    'organizationId': 'organizationid',
    'createdAt': 'created_at',
    'updatedAt': 'updated_at'
  }
};

// File patterns to check
const FILE_PATTERNS = [
  '**/*.ts',
  '**/*.tsx',
  '**/*.js',
  '**/*.jsx'
];

// Directories to exclude
const EXCLUDE_DIRS = [
  'node_modules',
  '.git',
  '.next',
  'dist',
  'build'
];

function findFiles(dir, patterns, excludeDirs) {
  const files = [];
  
  function walk(currentDir) {
    const items = fs.readdirSync(currentDir);
    
    for (const item of items) {
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        if (!excludeDirs.includes(item)) {
          walk(fullPath);
        }
      } else {
        // Check if file matches any pattern
        const matches = patterns.some(pattern => {
          const regex = new RegExp(pattern.replace(/\*\*/g, '.*').replace(/\.\*\./g, ''));
          return regex.test(item);
        });
        
        if (matches) {
          files.push(fullPath);
        }
      }
    }
  }
  
  walk(dir);
  return files;
}

function checkFileForColumnIssues(filePath) {
  const issues = [];
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Check each table's column mappings
    for (const [table, columnMap] of Object.entries(COLUMN_MAPPING)) {
      for (const [wrongColumn, correctColumn] of Object.entries(columnMap)) {
        // Look for patterns that might indicate database column usage
        const patterns = [
          `\\.${wrongColumn}`,           // object.property
          `\\['${wrongColumn}'\\]`,        // array access
          `\\["${wrongColumn}"\\]`,       // object key
          `\\{'${wrongColumn}'\\}`,        // object key
          `${wrongColumn}\\s*:`,           // object property
          `${wrongColumn}\\s*=`,           // assignment
          `\\.${wrongColumn}\\(`,          // method call
          `from\\('${table}'\\).*\\.${wrongColumn}`, // Supabase query
          `\\.${wrongColumn}\\s*=`,        // assignment
          `\\.${wrongColumn}\\s*\\?`,       // optional chaining
        ];
        
        for (const pattern of patterns) {
          const regex = new RegExp(pattern, 'g');
          const matches = content.match(regex);
          
          if (matches) {
            matches.forEach((match, index) => {
              // Get line number
              const lines = content.substring(0, content.indexOf(match)).split('\n');
              const lineNumber = lines.length;
              
              issues.push({
                file: filePath,
                line: lineNumber,
                table: table,
                wrongColumn: wrongColumn,
                correctColumn: correctColumn,
                match: match,
                context: lines[lines.length - 1] || ''
              });
            });
          }
        }
      }
    }
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error.message);
  }
  
  return issues;
}

function checkSupabaseQueries(filePath) {
  const issues = [];
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Check for Supabase query patterns that might use wrong column names
    const supabasePatterns = [
      {
        pattern: /from\(['"]([^'"]+)['"]\).*\.select\(([^)]+)\)/g,
        check: (match, table, columns) => {
          const columnList = columns.split(',').map(col => col.trim().replace(/['"]/g, ''));
          const issues = [];
          
          for (const column of columnList) {
            if (COLUMN_MAPPING[table] && COLUMN_MAPPING[table][column]) {
              issues.push({
                type: 'supabase_select',
                table: table,
                wrongColumn: column,
                correctColumn: COLUMN_MAPPING[table][column]
              });
            }
          }
          
          return issues;
        }
      },
      {
        pattern: /\.eq\(['"]([^'"]+)['"],\s*['"]([^'"]+)['"]\)/g,
        check: (match, column, value) => {
          // Find which table this column belongs to
          for (const [table, columnMap] of Object.entries(COLUMN_MAPPING)) {
            if (columnMap[column]) {
              return [{
                type: 'supabase_eq',
                table: table,
                wrongColumn: column,
                correctColumn: columnMap[column]
              }];
            }
          }
          return [];
        }
      },
      {
        pattern: /\.insert\(\{([^}]+)\}\)/g,
        check: (match, insertData) => {
          const issues = [];
          // Parse insert data for column names
          const pairs = insertData.split(',').map(pair => pair.trim());
          
          for (const pair of pairs) {
            const [column, value] = pair.split(':').map(s => s.trim().replace(/['"]/g, ''));
            
            for (const [table, columnMap] of Object.entries(COLUMN_MAPPING)) {
              if (columnMap[column]) {
                issues.push({
                  type: 'supabase_insert',
                  table: table,
                  wrongColumn: column,
                  correctColumn: columnMap[column]
                });
                break;
              }
            }
          }
          
          return issues;
        }
      }
    ];
    
    // Apply each pattern
    for (const patternConfig of supabasePatterns) {
      let match;
      while ((match = patternConfig.pattern.exec(content)) !== null) {
        const issues = patternConfig.check(...match);
        
        if (issues.length > 0) {
          const lines = content.substring(0, content.indexOf(match[0])).split('\n');
          const lineNumber = lines.length;
          
          issues.forEach(issue => {
            issues.push({
              file: filePath,
              line: lineNumber,
              table: issue.table,
              wrongColumn: issue.wrongColumn,
              correctColumn: issue.correctColumn,
              match: match[0],
              context: lines[lines.length - 1] || '',
              type: issue.type
            });
          });
        }
      }
    }
  } catch (error) {
    console.error(`Error checking Supabase queries in ${filePath}:`, error.message);
  }
  
  return issues;
}

function generateFixSuggestion(issue) {
  const suggestions = [];
  
  switch (issue.type) {
    case 'supabase_select':
      suggestions.push(`Replace '${issue.wrongColumn}' with '${issue.correctColumn}' in select()`);
      break;
    case 'supabase_eq':
      suggestions.push(`Replace '${issue.wrongColumn}' with '${issue.correctColumn}' in .eq()`);
      break;
    case 'supabase_insert':
      suggestions.push(`Replace '${issue.wrongColumn}' with '${issue.correctColumn}' in insert()`);
      break;
    default:
      suggestions.push(`Replace '${issue.wrongColumn}' with '${issue.correctColumn}'`);
  }
  
  return suggestions.join(' | ');
}

function main() {
  console.log('=== DESIGNOS CODE ALIGNMENT CHECK ===\n');
  
  const projectRoot = process.cwd();
  const files = findFiles(projectRoot, FILE_PATTERNS, EXCLUDE_DIRS);
  
  console.log(`Found ${files.length} files to check...\n`);
  
  const allIssues = [];
  
  // Check each file
  for (const file of files) {
    const issues = checkFileForColumnIssues(file);
    allIssues.push(...issues);
  }
  
  // Group issues by file
  const issuesByFile = {};
  allIssues.forEach(issue => {
    if (!issuesByFile[issue.file]) {
      issuesByFile[issue.file] = [];
    }
    issuesByFile[issue.file].push(issue);
  });
  
  // Generate report
  console.log('=== ALIGNMENT ISSUES FOUND ===\n');
  
  if (Object.keys(issuesByFile).length === 0) {
    console.log('No alignment issues found! All database column names are correct.\n');
  } else {
    console.log(`Found ${allIssues.length} alignment issues in ${Object.keys(issuesByFile).length} files:\n`);
    
    for (const [file, issues] of Object.entries(issuesByFile)) {
      console.log(`\n${file}:`);
      console.log('  Issues:');
      
      issues.forEach(issue => {
        console.log(`    Line ${issue.line}: ${issue.wrongColumn} -> ${issue.correctColumn}`);
        console.log(`      Context: ${issue.context}`);
        console.log(`      Match: ${issue.match}`);
        console.log(`      Fix: ${generateFixSuggestion(issue)}`);
        console.log('');
      });
    }
  }
  
  // Generate summary
  console.log('=== SUMMARY ===\n');
  
  const issueTableCounts = {};
  allIssues.forEach(issue => {
    if (!issueTableCounts[issue.table]) {
      issueTableCounts[issue.table] = 0;
    }
    issueTableCounts[issue.table]++;
  });
  
  console.log('Issues by table:');
  for (const [table, count] of Object.entries(issueTableCounts)) {
    console.log(`  ${table}: ${count} issues`);
  }
  
  // Generate fix script
  console.log('\n=== AUTOMATIC FIX SCRIPT ===\n');
  
  if (allIssues.length > 0) {
    console.log('To automatically fix these issues, run:');
    console.log('node scripts/fix-column-alignment.js');
    console.log('\nOr manually fix each file using the suggestions above.');
  }
  
  // Check for common patterns that might need updating
  console.log('\n=== COMMON PATTERNS TO CHECK ===\n');
  
  console.log('1. API Routes:');
  console.log('   - Check all files in apps/web/src/app/api/');
  console.log('   - Ensure database queries use correct column names');
  
  console.log('\n2. Database Utilities:');
  console.log('   - Check packages/db/src/');
  console.log('   - Ensure Prisma models match database schema');
  
  console.log('\n3. Components:');
  console.log('   - Check components that interact with database');
  console.log('   - Ensure form submissions use correct column names');
  
  console.log('\n4. Hooks:');
  console.log('   - Check hooks/ directory');
  console.log('   - Ensure data fetching uses correct column names');
  
  console.log('\n=== NEXT STEPS ===\n');
  
  console.log('1. Run the database alignment script:');
  console.log('   psql -h your-host -U your-user -d your-db < scripts/database-alignment.sql');
  
  console.log('\n2. Fix code alignment issues:');
  console.log('   - Manually fix each file or run the automatic fix script');
  
  console.log('\n3. Test the fixes:');
  console.log('   - Run npm run build');
  console.log('   - Test OAuth flow');
  console.log('   - Test project creation');
  
  console.log('\n4. Update Prisma schema:');
  console.log('   - Ensure Prisma schema matches database reality');
  console.log('   - Regenerate Prisma client');
  
  console.log('\n=== DONE ===\n');
}

if (require.main === module) {
  main();
}
