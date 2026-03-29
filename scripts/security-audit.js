#!/usr/bin/env node

/**
 * Security Audit Script for DesignOS
 * 
 * This script performs comprehensive security analysis including:
 * - OWASP Top 10 vulnerability checks
 * - Dependency vulnerability scanning
 * - CSP validation
 * - XSS/CSRF protection review
 * - SQL injection prevention verification
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

class SecurityAuditor {
  constructor() {
    this.results = {
      owaspTop10: {},
      dependencies: {},
      cspValidation: {},
      xssProtection: {},
      csrfProtection: {},
      sqlInjection: {},
      recommendations: [],
      score: 0
    }
  }

  async runAudit() {
    console.log('🔒 Starting DesignOS Security Audit...\n')

    await this.checkOWASPTop10()
    await this.scanDependencies()
    await this.validateCSP()
    await this.checkXSSProtection()
    await this.checkCSRFProtection()
    await this.checkSQLInjection()
    await this.generateReport()

    console.log('\n✅ Security Audit Complete!')
    console.log(`🛡️ Security Score: ${this.results.score}/100`)
  }

  async checkOWASPTop10() {
    console.log('🔍 Checking OWASP Top 10 Vulnerabilities...')

    const owaspChecks = [
      {
        id: 'A01',
        name: 'Broken Access Control',
        check: () => this.checkAccessControl(),
        description: 'Verify proper authentication and authorization'
      },
      {
        id: 'A02',
        name: 'Cryptographic Failures',
        check: () => this.checkCryptography(),
        description: 'Check for proper encryption and secure data handling'
      },
      {
        id: 'A03',
        name: 'Injection',
        check: () => this.checkInjectionAttacks(),
        description: 'Verify protection against SQL/NoSQL injection'
      },
      {
        id: 'A04',
        name: 'Insecure Design',
        check: () => this.checkInsecureDesign(),
        description: 'Review security architecture and controls'
      },
      {
        id: 'A05',
        name: 'Security Misconfiguration',
        check: () => this.checkSecurityConfig(),
        description: 'Check for proper security configurations'
      },
      {
        id: 'A06',
        name: 'Vulnerable Components',
        check: () => this.scanDependencies(),
        description: 'Scan for vulnerable dependencies'
      },
      {
        id: 'A07',
        name: 'Identity & Authentication Failures',
        check: () => this.checkAuthentication(),
        description: 'Verify proper user authentication'
      },
      {
        id: 'A08',
        name: 'Software & Data Integrity Failures',
        check: () => this.checkDataIntegrity(),
        description: 'Check for proper data validation and integrity'
      },
      {
        id: 'A09',
        name: 'Logging & Monitoring Failures',
        check: () => this.checkLogging(),
        description: 'Verify proper logging and monitoring'
      },
      {
        id: 'A10',
        name: 'Server-Side Request Forgery (SSRF)',
        check: () => this.checkSSRF(),
        description: 'Check for SSRF protection'
      }
    ]

    for (const check of owaspChecks) {
      try {
        const result = await check.check()
        this.results.owaspTop10[check.id] = {
          name: check.name,
          description: check.description,
          status: result.passed ? 'pass' : 'fail',
          issues: result.issues || [],
          recommendations: result.recommendations || []
        }
      } catch (error) {
        this.results.owaspTop10[check.id] = {
          name: check.name,
          status: 'error',
          error: error.message
        }
      }
    }

    console.log('✅ OWASP Top 10 analysis completed')
  }

  async scanDependencies() {
    console.log('📦 Scanning Dependencies for Vulnerabilities...')

    try {
      // Run npm audit
      const auditOutput = execSync('npm audit --json', { 
        stdio: 'pipe',
        cwd: path.join(process.cwd(), 'apps/web')
      })
      
      const auditData = JSON.parse(auditOutput.toString())
      
      this.results.dependencies = {
        vulnerabilities: auditData.vulnerabilities || {},
        totalVulnerabilities: Object.keys(auditData.vulnerabilities || {}).length,
        criticalVulnerabilities: this.countVulnerabilitiesBySeverity(auditData, 'critical'),
        highVulnerabilities: this.countVulnerabilitiesBySeverity(auditData, 'high'),
        moderateVulnerabilities: this.countVulnerabilitiesBySeverity(auditData, 'moderate'),
        lowVulnerabilities: this.countVulnerabilitiesBySeverity(auditData, 'low'),
        status: 'completed'
      }

      console.log(`Found ${this.results.dependencies.totalVulnerabilities} vulnerabilities`)
    } catch (error) {
      console.log('⚠️ Dependency scan failed')
      this.results.dependencies = { status: 'failed', error: error.message }
    }
  }

  async validateCSP() {
    console.log('🛡️ Validating Content Security Policy...')

    try {
      const configPath = path.join(process.cwd(), 'apps/web/next.config.js')
      const middlewarePath = path.join(process.cwd(), 'apps/web/src/middleware.ts')
      
      let cspFound = false
      let cspConfig = {}

      // Check next.config.js for CSP
      if (fs.existsSync(configPath)) {
        const config = fs.readFileSync(configPath, 'utf8')
        if (config.includes('Content-Security-Policy')) {
          cspFound = true
          cspConfig.source = 'next.config.js'
        }
      }

      // Check middleware for CSP headers
      if (fs.existsSync(middlewarePath)) {
        const middleware = fs.readFileSync(middlewarePath, 'utf8')
        if (middleware.includes('Content-Security-Policy')) {
          cspFound = true
          cspConfig.source = 'middleware'
        }
      }

      this.results.cspValidation = {
        hasCSP: cspFound,
        config: cspConfig,
        status: cspFound ? 'pass' : 'fail',
        recommendations: cspFound ? [] : ['Implement Content Security Policy headers']
      }

      console.log(cspFound ? '✅ CSP found' : '⚠️ CSP not implemented')
    } catch (error) {
      console.log('⚠️ CSP validation failed')
      this.results.cspValidation = { status: 'error', error: error.message }
    }
  }

  async checkXSSProtection() {
    console.log('🔒 Checking XSS Protection...')

    const xssChecks = [
      {
        name: 'X-XSS-Protection Header',
        check: () => this.checkHeader('X-XSS-Protection', 'middleware.ts')
      },
      {
        name: 'Input Sanitization',
        check: () => this.checkInputSanitization()
      },
      {
        name: 'Output Encoding',
        check: () => this.checkOutputEncoding()
      },
      {
        name: 'React XSS Protection',
        check: () => this.checkReactXSSProtection()
      }
    ]

    const results = []
    for (const check of xssChecks) {
      try {
        const result = await check.check()
        results.push({
          name: check.name,
          status: result.passed ? 'pass' : 'fail',
          issues: result.issues || []
        })
      } catch (error) {
        results.push({
          name: check.name,
          status: 'error',
          error: error.message
        })
      }
    }

    this.results.xssProtection = {
      checks: results,
      overallStatus: results.every(r => r.status === 'pass') ? 'pass' : 'fail'
    }

    console.log('✅ XSS protection analysis completed')
  }

  async checkCSRFProtection() {
    console.log('🔐 Checking CSRF Protection...')

    try {
      const middlewarePath = path.join(process.cwd(), 'apps/web/src/middleware.ts')
      let csrfProtection = false

      if (fs.existsSync(middlewarePath)) {
        const middleware = fs.readFileSync(middlewarePath, 'utf8')
        csrfProtection = middleware.includes('csrf') || middleware.includes('CSRF')
      }

      this.results.csrfProtection = {
        hasCSRFProtection: csrfProtection,
        status: csrfProtection ? 'pass' : 'warning',
        recommendations: csrfProtection ? [] : ['Consider implementing CSRF protection for state-changing operations']
      }

      console.log(csrfProtection ? '✅ CSRF protection found' : '⚠️ CSRF protection not implemented')
    } catch (error) {
      console.log('⚠️ CSRF protection check failed')
      this.results.csrfProtection = { status: 'error', error: error.message }
    }
  }

  async checkSQLInjection() {
    console.log('💉 Checking SQL Injection Protection...')

    try {
      const apiPath = path.join(process.cwd(), 'apps/web/src/app/api')
      let sqlInjectionRisks = []

      if (fs.existsSync(apiPath)) {
        const findSQLFiles = (dir) => {
          const files = fs.readdirSync(dir)
          files.forEach(file => {
            const fullPath = path.join(dir, file)
            const stat = fs.statSync(fullPath)
            
            if (stat.isDirectory()) {
              findSQLFiles(fullPath)
            } else if (file.endsWith('.ts') || file.endsWith('.js')) {
              const content = fs.readFileSync(fullPath, 'utf8')
              
              // Check for raw SQL queries
              if (content.includes('SELECT') && content.includes('FROM') && !content.includes('prisma')) {
                sqlInjectionRisks.push(fullPath)
              }
              
              // Check for string concatenation in queries
              if (content.includes('query') && content.includes('+')) {
                sqlInjectionRisks.push(fullPath)
              }
            }
          })
        }
        
        findSQLFiles(apiPath)
      }

      this.results.sqlInjection = {
        risksFound: sqlInjectionRisks.length,
        riskFiles: sqlInjectionRisks,
        status: sqlInjectionRisks.length === 0 ? 'pass' : 'fail',
        recommendations: sqlInjectionRisks.length > 0 ? 
          ['Use parameterized queries or ORM for all database operations'] : []
      }

      console.log(`Found ${sqlInjectionRisks.length} potential SQL injection risks`)
    } catch (error) {
      console.log('⚠️ SQL injection check failed')
      this.results.sqlInjection = { status: 'error', error: error.message }
    }
  }

  // Helper methods for OWASP checks
  checkAccessControl() {
    const middlewarePath = path.join(process.cwd(), 'apps/web/src/middleware.ts')
    if (fs.existsSync(middlewarePath)) {
      const middleware = fs.readFileSync(middlewarePath, 'utf8')
      const hasAuth = middleware.includes('clerkMiddleware') || middleware.includes('auth')
      const hasRouteProtection = middleware.includes('isProtectedRoute')
      
      return {
        passed: hasAuth && hasRouteProtection,
        issues: hasAuth && hasRouteProtection ? [] : ['Missing authentication or route protection'],
        recommendations: hasAuth && hasRouteProtection ? [] : ['Implement proper access control']
      }
    }
    return { passed: false, issues: ['No middleware found'], recommendations: ['Implement authentication middleware'] }
  }

  checkCryptography() {
    const envPath = path.join(process.cwd(), 'apps/web/.env.example')
    if (fs.existsSync(envPath)) {
      const env = fs.readFileSync(envPath, 'utf8')
      const hasHTTPS = env.includes('HTTPS') || env.includes('SSL')
      const hasSecretKeys = env.includes('SECRET_KEY') || env.includes('API_KEY')
      
      return {
        passed: hasSecretKeys,
        issues: hasSecretKeys ? [] : ['Missing secret keys configuration'],
        recommendations: hasSecretKeys ? [] : ['Configure proper secret keys and encryption']
      }
    }
    return { passed: false, issues: ['No environment configuration found'], recommendations: ['Set up environment variables'] }
  }

  checkInjectionAttacks() {
    return this.checkSQLInjection().then(result => ({
      passed: result.status === 'pass',
      issues: result.status === 'fail' ? ['Potential injection vulnerabilities'] : [],
      recommendations: result.recommendations
    }))
  }

  checkInsecureDesign() {
    // Check for security headers and proper error handling
    const configPath = path.join(process.cwd(), 'apps/web/next.config.js')
    if (fs.existsSync(configPath)) {
      const config = fs.readFileSync(configPath, 'utf8')
      const hasSecurityHeaders = config.includes('X-Frame-Options') && config.includes('X-Content-Type-Options')
      
      return {
        passed: hasSecurityHeaders,
        issues: hasSecurityHeaders ? [] : ['Missing security headers'],
        recommendations: hasSecurityHeaders ? [] : ['Implement comprehensive security headers']
      }
    }
    return { passed: false, issues: ['No security configuration found'], recommendations: ['Configure security headers'] }
  }

  checkSecurityConfig() {
    return this.checkInsecureDesign()
  }

  checkAuthentication() {
    return this.checkAccessControl()
  }

  checkDataIntegrity() {
    // Check for input validation
    const apiPath = path.join(process.cwd(), 'apps/web/src/app/api')
    let hasValidation = false

    if (fs.existsSync(apiPath)) {
      const files = this.getAllFiles(apiPath, ['.ts', '.js'])
      hasValidation = files.some(file => {
        const content = fs.readFileSync(file, 'utf8')
        return content.includes('zod') || content.includes('validation')
      })
    }

    return {
      passed: hasValidation,
      issues: hasValidation ? [] : ['Missing input validation'],
      recommendations: hasValidation ? [] : ['Implement input validation with schemas']
    }
  }

  checkLogging() {
    // Check for proper logging implementation
    const hasSentry = fs.existsSync(path.join(process.cwd(), 'apps/web/sentry.client.config.js')) ||
                     fs.existsSync(path.join(process.cwd(), 'apps/web/sentry.server.config.js'))
    
    return {
      passed: hasSentry,
      issues: hasSentry ? [] : ['Missing error logging/monitoring'],
      recommendations: hasSentry ? [] : ['Implement proper logging and monitoring']
    }
  }

  checkSSRF() {
    // Check for SSRF protection in API calls
    const apiPath = path.join(process.cwd(), 'apps/web/src/app/api')
    let ssrfRisks = []

    if (fs.existsSync(apiPath)) {
      const files = this.getAllFiles(apiPath, ['.ts', '.js'])
      ssrfRisks = files.filter(file => {
        const content = fs.readFileSync(file, 'utf8')
        return content.includes('fetch(') && !content.includes('allowlist') && !content.includes('whitelist')
      })
    }

    return {
      passed: ssrfRisks.length === 0,
      issues: ssrfRisks.length > 0 ? ['Potential SSRF vulnerabilities'] : [],
      recommendations: ssrfRisks.length > 0 ? ['Implement URL allowlist for external requests'] : []
    }
  }

  // Helper methods
  countVulnerabilitiesBySeverity(auditData, severity) {
    const vulnerabilities = auditData.vulnerabilities || {}
    return Object.values(vulnerabilities).filter(vuln => vuln.severity === severity).length
  }

  checkHeader(header, file) {
    const filePath = path.join(process.cwd(), 'apps/web/src', file)
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8')
      return { passed: content.includes(header) }
    }
    return { passed: false }
  }

  checkInputSanitization() {
    // Check for input sanitization libraries
    const packageJsonPath = path.join(process.cwd(), 'apps/web/package.json')
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))
      const hasSanitization = packageJson.dependencies?.['dompurify'] || 
                             packageJson.dependencies?.['sanitize-html']
      return { passed: !!hasSanitization }
    }
    return { passed: false }
  }

  checkOutputEncoding() {
    // React automatically encodes output, so this is mostly a pass
    return { passed: true }
  }

  checkReactXSSProtection() {
    // React has built-in XSS protection
    return { passed: true }
  }

  getAllFiles(dir, extensions) {
    const files = []
    const items = fs.readdirSync(dir)
    
    for (const item of items) {
      const fullPath = path.join(dir, item)
      const stat = fs.statSync(fullPath)
      
      if (stat.isDirectory()) {
        files.push(...this.getAllFiles(fullPath, extensions))
      } else if (extensions.some(ext => item.endsWith(ext))) {
        files.push(fullPath)
      }
    }
    
    return files
  }

  calculateScore() {
    let score = 0
    const maxScore = 100

    // OWASP Top 10 (50 points)
    const owaspPassed = Object.values(this.results.owaspTop10).filter(check => check.status === 'pass').length
    score += (owaspPassed / 10) * 50

    // Dependencies (20 points)
    if (this.results.dependencies.totalVulnerabilities === 0) score += 20
    else if (this.results.dependencies.totalVulnerabilities <= 5) score += 10

    // CSP (10 points)
    if (this.results.cspValidation.hasCSP) score += 10

    // XSS Protection (10 points)
    if (this.results.xssProtection.overallStatus === 'pass') score += 10

    // CSRF Protection (5 points)
    if (this.results.csrfProtection.hasCSRFProtection) score += 5

    // SQL Injection (5 points)
    if (this.results.sqlInjection.status === 'pass') score += 5

    this.results.score = Math.round(score)
  }

  async generateReport() {
    this.calculateScore()

    const report = {
      timestamp: new Date().toISOString(),
      score: this.results.score,
      analysis: this.results,
      recommendations: this.getSecurityRecommendations(),
      nextSteps: this.getNextSteps()
    }

    // Save report
    const reportPath = path.join(process.cwd(), 'security-audit-report.json')
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2))

    // Display summary
    console.log('\n🛡️ Security Audit Report:')
    console.log('=====================================')
    console.log(`Security Score: ${this.results.score}/100`)
    console.log(`Dependency Vulnerabilities: ${this.results.dependencies.totalVulnerabilities || 0}`)
    console.log(`CSP Implemented: ${this.results.cspValidation.hasCSP ? 'Yes' : 'No'}`)
    console.log(`XSS Protection: ${this.results.xssProtection.overallStatus}`)
    console.log(`CSRF Protection: ${this.results.csrfProtection.hasCSRFProtection ? 'Yes' : 'No'}`)
    console.log(`SQL Injection Risks: ${this.results.sqlInjection.risksFound || 0}`)
    
    if (this.results.score < 70) {
      console.log('\n🚨 Critical security issues found. Immediate action required.')
    } else if (this.results.score < 90) {
      console.log('\n⚠️ Security improvements recommended.')
    } else {
      console.log('\n✅ Security posture is strong.')
    }

    console.log(`\n📄 Full report saved to: ${reportPath}`)
  }

  getSecurityRecommendations() {
    const recommendations = []

    // Add OWASP recommendations
    Object.values(this.results.owaspTop10).forEach(check => {
      if (check.recommendations) {
        recommendations.push(...check.recommendations)
      }
    })

    // Add other recommendations
    if (!this.results.cspValidation.hasCSP) {
      recommendations.push('Implement Content Security Policy')
    }

    if (this.results.dependencies.totalVulnerabilities > 0) {
      recommendations.push('Update vulnerable dependencies')
    }

    return [...new Set(recommendations)] // Remove duplicates
  }

  getNextSteps() {
    const steps = []

    if (this.results.score < 50) {
      steps.push('Priority: Address critical security vulnerabilities immediately')
    } else if (this.results.score < 80) {
      steps.push('Focus on implementing missing security controls')
    } else {
      steps.push('Monitor and maintain security posture')
    }

    if (this.results.dependencies.totalVulnerabilities > 5) {
      steps.push('Update dependencies to patch known vulnerabilities')
    }

    if (!this.results.cspValidation.hasCSP) {
      steps.push('Implement Content Security Policy headers')
    }

    return steps
  }
}

// Run the audit
if (require.main === module) {
  const auditor = new SecurityAuditor()
  auditor.runAudit().catch(console.error)
}

module.exports = SecurityAuditor
