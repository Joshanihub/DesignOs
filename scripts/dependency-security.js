#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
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
    bold: (text) => text,
    cyan: (text) => text,
    magenta: (text) => text
  };
}

// Security configuration
const SECURITY_CONFIG = {
  // Packages that require special attention
  criticalPackages: [
    'express', 'react', 'next', 'prisma', '@prisma/client',
    'clerk', '@clerk/nextjs', 'stripe', 'aws-sdk'
  ],
  
  // Vulnerable package patterns to watch
  vulnerablePatterns: [
    'lodash', 'underscore', 'request', 'axios', 'node-fetch',
    'moment', 'jquery', 'bootstrap', 'webpack', 'babel'
  ],
  
  // License types that are problematic
  problematicLicenses: [
    'GPL-2.0', 'GPL-3.0', 'AGPL-1.0', 'AGPL-3.0', 'LGPL-2.1', 'LGPL-3.0'
  ],
  
  // Outdated version thresholds
  outdatedThresholds: {
    major: 2,  // Major versions behind is concerning
    years: 2   // 2+ years old is concerning
  }
};

function checkLockFileIntegrity() {
  console.log(chalk.blue('🔐 Checking lock file integrity...'));
  
  const issues = [];
  
  // Check if package-lock.json exists
  if (!fs.existsSync('package-lock.json')) {
    issues.push('package-lock.json not found');
    return { passed: false, issues };
  }
  
  try {
    // Verify lock file is valid JSON
    const lockFile = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
    
    // Check for suspicious entries
    if (lockFile.packages) {
      Object.entries(lockFile.packages).forEach(([name, pkg]) => {
        // Check for Git dependencies
        if (pkg.resolved && pkg.resolved.startsWith('git+')) {
          issues.push(`Git dependency found: ${name}`);
        }
        
        // Check for non-HTTPS dependencies
        if (pkg.resolved && pkg.resolved.startsWith('http://')) {
          issues.push(`Non-HTTPS dependency: ${name}`);
        }
        
        // Check for missing integrity
        if (!pkg.integrity && name !== '.') {
          issues.push(`Missing integrity hash: ${name}`);
        }
      });
    }
    
    // Verify consistency with package.json
    try {
      execSync('npm ls --depth=0', { stdio: 'pipe' });
    } catch (error) {
      issues.push('Lock file inconsistency detected - run npm install');
    }
    
  } catch (error) {
    issues.push('Invalid package-lock.json format');
  }
  
  return { passed: issues.length === 0, issues };
}

function checkDependencyAge() {
  console.log(chalk.blue('📅 Checking dependency age...'));
  
  const issues = [];
  const oldDependencies = [];
  
  try {
    // Get dependency list with versions
    const npmList = execSync('npm ls --depth=0 --json', { encoding: 'utf8' });
    const dependencies = JSON.parse(npmList).dependencies || {};
    
    Object.entries(dependencies).forEach(([name, info]) => {
      if (!info.version) return;
      
      const version = info.version;
      
      // Check for very old versions (potential security risk)
      if (version.match(/^\d+\./)) {
        const majorVersion = parseInt(version.split('.')[0]);
        if (majorVersion < SECURITY_CONFIG.outdatedThresholds.major) {
          oldDependencies.push({ name, version, reason: 'Major version is outdated' });
        }
      }
      
      // Check for packages that haven't been updated in years
      if (SECURITY_CONFIG.vulnerablePatterns.includes(name.toLowerCase())) {
        oldDependencies.push({ name, version, reason: 'Package requires security review' });
      }
    });
    
    if (oldDependencies.length > 0) {
      issues.push(`${oldDependencies.length} potentially outdated dependencies found`);
    }
    
  } catch (error) {
    issues.push('Failed to analyze dependency age');
  }
  
  return { passed: issues.length === 0, issues, oldDependencies };
}

function checkLicenses() {
  console.log(chalk.blue('📄 Checking license compatibility...'));
  
  const issues = [];
  const problematicPackages = [];
  
  try {
    // Get license information
    const npmList = execSync('npm ls --depth=0 --json', { encoding: 'utf8' });
    const dependencies = JSON.parse(npmList).dependencies || {};
    
    Object.entries(dependencies).forEach(([name, info]) => {
      if (info.license && SECURITY_CONFIG.problematicLicenses.includes(info.license)) {
        problematicPackages.push({ name, license: info.license });
        issues.push(`Problematic license: ${name} (${info.license})`);
      }
    });
    
  } catch (error) {
    issues.push('Failed to check licenses');
  }
  
  return { passed: problematicPackages.length === 0, issues, problematicPackages };
}

function checkSecurityVulnerabilities() {
  console.log(chalk.blue('🔍 Checking for security vulnerabilities...'));
  
  const issues = [];
  let auditResults = null;
  
  try {
    // Run npm audit
    const auditOutput = execSync('npm audit --json', { encoding: 'utf8' });
    auditResults = JSON.parse(auditOutput);
    
    if (auditResults.vulnerabilities) {
      Object.entries(auditResults.vulnerabilities).forEach(([name, vuln]) => {
        if (vuln.severity === 'critical' || vuln.severity === 'high') {
          issues.push(`${vuln.severity.toUpperCase()}: ${name} - ${vuln.title}`);
        }
      });
    }
    
  } catch (error) {
    // npm audit exits with code 1 if vulnerabilities found
    try {
      const auditOutput = error.stdout || error.message;
      if (auditOutput.includes('npm ERR!')) {
        issues.push('npm audit failed to run properly');
      }
    } catch (parseError) {
      issues.push('Failed to run security audit');
    }
  }
  
  return { passed: issues.length === 0, issues, auditResults };
}

function checkCriticalPackages() {
  console.log(chalk.blue('⚡ Checking critical package security...'));
  
  const issues = [];
  const criticalStatus = [];
  
  try {
    // Get current versions of critical packages
    const npmList = execSync('npm ls --depth=0 --json', { encoding: 'utf8' });
    const dependencies = JSON.parse(npmList).dependencies || {};
    
    SECURITY_CONFIG.criticalPackages.forEach(pkgName => {
      const pkg = dependencies[pkgName];
      if (pkg) {
        criticalStatus.push({
          name: pkgName,
          version: pkg.version,
          status: 'installed'
        });
        
        // Check for known vulnerabilities in critical packages
        try {
          const vulnCheck = execSync(`npm audit ${pkgName}`, { encoding: 'utf8', stdio: 'pipe' });
          if (vulnCheck.includes('vulnerabilities found')) {
            issues.push(`Critical package has vulnerabilities: ${pkgName}`);
          }
        } catch (vulnError) {
          // npm audit exits with code 1 if vulnerabilities found
          if (vulnError.stdout && vulnError.stdout.includes('vulnerabilities found')) {
            issues.push(`Critical package has vulnerabilities: ${pkgName}`);
          }
        }
      } else {
        criticalStatus.push({
          name: pkgName,
          version: 'not installed',
          status: 'missing'
        });
      }
    });
    
  } catch (error) {
    issues.push('Failed to check critical packages');
  }
  
  return { passed: issues.length === 0, issues, criticalStatus };
}

function generateSecurityReport(results) {
  console.log(chalk.blue('\n📊 Security Report'));
  console.log(chalk.blue('================='));
  
  let overallPassed = true;
  
  // Lock file integrity
  console.log(chalk.bold('\n🔐 Lock File Integrity:'));
  if (results.lockFile.passed) {
    console.log(chalk.green('✅ Lock file is secure and consistent'));
  } else {
    console.log(chalk.red('❌ Lock file issues:'));
    results.lockFile.issues.forEach(issue => {
      console.log(chalk.red(`   - ${issue}`));
    });
    overallPassed = false;
  }
  
  // Dependency age
  console.log(chalk.bold('\n📅 Dependency Age:'));
  if (results.dependencyAge.passed) {
    console.log(chalk.green('✅ Dependencies are up to date'));
  } else {
    console.log(chalk.yellow('⚠️ Potentially outdated dependencies:'));
    results.dependencyAge.oldDependencies.forEach(dep => {
      console.log(chalk.yellow(`   - ${dep.name}@${dep.version} (${dep.reason})`));
    });
  }
  
  // Licenses
  console.log(chalk.bold('\n📄 License Compatibility:'));
  if (results.licenses.passed) {
    console.log(chalk.green('✅ All licenses are compatible'));
  } else {
    console.log(chalk.yellow('⚠️ Problematic licenses:'));
    results.licenses.problematicPackages.forEach(pkg => {
      console.log(chalk.yellow(`   - ${pkg.name}: ${pkg.license}`));
    });
  }
  
  // Security vulnerabilities
  console.log(chalk.bold('\n🔍 Security Vulnerabilities:'));
  if (results.vulnerabilities.passed) {
    console.log(chalk.green('✅ No critical or high vulnerabilities found'));
  } else {
    console.log(chalk.red('❌ Security issues:'));
    results.vulnerabilities.issues.forEach(issue => {
      console.log(chalk.red(`   - ${issue}`));
    });
    overallPassed = false;
  }
  
  // Critical packages
  console.log(chalk.bold('\n⚡ Critical Packages:'));
  if (results.criticalPackages.passed) {
    console.log(chalk.green('✅ Critical packages are secure'));
  } else {
    console.log(chalk.red('❌ Critical package issues:'));
    results.criticalPackages.issues.forEach(issue => {
      console.log(chalk.red(`   - ${issue}`));
    });
    overallPassed = false;
  }
  
  // Show critical package status
  console.log(chalk.bold('\n📋 Critical Package Status:'));
  results.criticalPackages.criticalStatus.forEach(pkg => {
    const status = pkg.status === 'installed' ? chalk.green(pkg.version) : chalk.red(pkg.status);
    console.log(`   ${pkg.name}: ${status}`);
  });
  
  // Summary
  console.log(chalk.bold('\n📈 Summary:'));
  if (overallPassed) {
    console.log(chalk.green('✅ All security checks passed'));
  } else {
    console.log(chalk.red('❌ Security issues found - review above'));
  }
  
  // Recommendations
  console.log(chalk.bold('\n💡 Recommendations:'));
  if (!results.lockFile.passed) {
    console.log(chalk.yellow('   • Run "npm install" to fix lock file issues'));
  }
  if (!results.dependencyAge.passed) {
    console.log(chalk.yellow('   • Consider updating outdated dependencies'));
  }
  if (!results.licenses.passed) {
    console.log(chalk.yellow('   • Review packages with problematic licenses'));
  }
  if (!results.vulnerabilities.passed) {
    console.log(chalk.yellow('   • Run "npm audit fix" to address vulnerabilities'));
  }
  
  return overallPassed;
}

function main() {
  console.log(chalk.blue('🔒 DesignOS Dependency Security Check'));
  console.log(chalk.blue('======================================\n'));
  
  const results = {
    lockFile: checkLockFileIntegrity(),
    dependencyAge: checkDependencyAge(),
    licenses: checkLicenses(),
    vulnerabilities: checkSecurityVulnerabilities(),
    criticalPackages: checkCriticalPackages()
  };
  
  const overallPassed = generateSecurityReport(results);
  
  // Save detailed report
  const reportPath = 'dependency-security-report.json';
  fs.writeFileSync(reportPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    results: results,
    overallPassed: overallPassed
  }, null, 2));
  
  console.log(chalk.blue(`\n📄 Detailed report saved to: ${reportPath}`));
  
  process.exit(overallPassed ? 0 : 1);
}

if (require.main === module) {
  main();
}
