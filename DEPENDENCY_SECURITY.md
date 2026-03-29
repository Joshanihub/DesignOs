# Dependency Security Management

## Overview

DesignOS implements comprehensive dependency security management to ensure all third-party packages are secure, up-to-date, and properly licensed. This includes automated scanning, lock file integrity verification, and continuous monitoring.

## 🔒 Security Features

### 1. Automated Vulnerability Scanning

- **npm Audit**: Integrated into CI/CD pipeline
- **Snyk Integration**: Additional vulnerability detection
- **GitHub Dependabot**: Automated dependency updates
- **Custom Security Scripts**: Enhanced local scanning

### 2. Lock File Integrity

- **Integrity Verification**: SHA-256 hash validation
- **Consistency Checks**: Ensures lock file matches package.json
- **Suspicious Entry Detection**: Git dependencies, non-HTTPS URLs
- **Tamper Protection**: Prevents malicious package injection

### 3. License Compliance

- **License Analysis**: Automated license compatibility checking
- **Problematic License Detection**: GPL, AGPL, LGPL identification
- **Compliance Reporting**: Detailed license inventory
- **Risk Assessment**: Legal risk evaluation

### 4. Dependency Age Monitoring

- **Outdated Detection**: Identifies old major versions
- **Security Review**: Flags packages needing review
- **Update Recommendations**: Suggests safe updates
- **Risk Scoring**: Prioritizes high-risk packages

## 🛠️ Implementation

### GitHub Actions Workflow

```yaml
# .github/workflows/security.yml
name: Security
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * *'  # Daily at 2 AM UTC

jobs:
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run npm audit
        run: npm audit --audit-level=moderate
      
      - name: Run Snyk security scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
      
      - name: Lock file integrity check
        run: npm run security:lockfile
```

### Dependabot Configuration

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "09:00"
    open-pull-requests-limit: 10
    reviewers:
      - "security-team"
    labels:
      - "dependencies"
      - "security"
```

### Local Security Scripts

```bash
# Run comprehensive security check
npm run security:full

# Check dependencies specifically
npm run security:dependencies

# Verify lock file integrity
npm run security:lockfile

# Run npm audit
npm run security:audit
```

## 📊 Security Checks

### Lock File Integrity

**What it checks:**
- ✅ package-lock.json exists and is valid JSON
- ✅ No Git dependencies (git+https://)
- ✅ No non-HTTPS dependencies (http://)
- ✅ All packages have integrity hashes
- ✅ Lock file consistency with package.json

**Commands:**
```bash
node scripts/dependency-security.js
```

### Dependency Age Analysis

**What it checks:**
- ✅ Major version lag (2+ versions behind)
- ✅ Known vulnerable packages (lodash, moment, etc.)
- ✅ Packages requiring security review
- ✅ Update recommendations

**Critical Packages Monitored:**
- express, react, next, prisma
- @prisma/client, clerk, @clerk/nextjs
- stripe, aws-sdk

### License Compliance

**Problematic Licenses:**
- GPL-2.0, GPL-3.0 (Strong copyleft)
- AGPL-1.0, AGPL-3.0 (Network copyleft)
- LGPL-2.1, LGPL-3.0 (Weak copyleft)

**Compliance Process:**
1. Automatic detection during CI/CD
2. Manual review for flagged packages
3. Legal team consultation if needed
4. Package replacement or licensing

### Vulnerability Scanning

**Severity Levels:**
- 🔴 **Critical**: Immediate action required
- 🟠 **High**: Fix within 7 days
- 🟡 **Moderate**: Fix within 30 days
- 🟢 **Low**: Fix in next update cycle

**Scanning Tools:**
- npm audit (built-in)
- Snyk (enhanced detection)
- GitHub Dependabot (automated updates)

## 🔧 Configuration

### Security Scripts

```json
{
  "scripts": {
    "security:audit": "npm audit --audit-level=moderate",
    "security:check": "npm run security:audit && npm run secrets:scan",
    "security:fix": "npm audit fix",
    "security:dependencies": "node scripts/dependency-security.js",
    "security:lockfile": "node scripts/dependency-security.js",
    "security:full": "npm run security:audit && npm run security:dependencies && npm run secrets:scan"
  }
}
```

### Critical Package Monitoring

```javascript
// scripts/dependency-security.js
const SECURITY_CONFIG = {
  criticalPackages: [
    'express', 'react', 'next', 'prisma', '@prisma/client',
    'clerk', '@clerk/nextjs', 'stripe', 'aws-sdk'
  ],
  vulnerablePatterns: [
    'lodash', 'underscore', 'request', 'axios', 'node-fetch',
    'moment', 'jquery', 'bootstrap', 'webpack', 'babel'
  ],
  problematicLicenses: [
    'GPL-2.0', 'GPL-3.0', 'AGPL-1.0', 'AGPL-3.0', 'LGPL-2.1', 'LGPL-3.0'
  ]
};
```

## 🚨 Incident Response

### Critical Vulnerability Found

1. **Immediate Actions**
   - Block deployment if critical vuln exists
   - Notify security team immediately
   - Assess impact and affected systems
   - Create security incident ticket

2. **Investigation**
   - Determine vulnerability scope
   - Check for active exploitation
   - Review dependency usage in code
   - Identify all affected versions

3. **Remediation**
   - Update to safe version immediately
   - If no safe version, find alternative
   - Test thoroughly in staging
   - Deploy with security review

4. **Post-Incident**
   - Document lessons learned
   - Update scanning patterns
   - Review dependency selection process
   - Improve monitoring

### Supply Chain Attack

1. **Detection**
   - Unusual dependency behavior
   - Integrity hash mismatches
   - Suspicious package updates
   - Code analysis anomalies

2. **Response**
   - Immediate package rollback
   - Full security audit
   - Check all deployments
   - Notify affected users

## 📈 Monitoring & Reporting

### Daily Automated Checks

- **Vulnerability Scanning**: npm audit + Snyk
- **Lock File Integrity**: Hash verification
- **Dependency Age**: Outdated package detection
- **License Compliance**: Problematic license detection

### Weekly Reports

- **Security Score**: Overall security health
- **Vulnerability Trends**: New issues over time
- **Update Status**: Pending dependency updates
- **Risk Assessment**: High-risk packages

### Monthly Reviews

- **Security Posture**: Comprehensive assessment
- **Dependency Inventory**: Complete package list
- **License Audit**: Full compliance review
- **Risk Management**: Mitigation strategies

## 🧪 Testing

### Security Test Suite

```bash
# Test all security features
npm run security:full

# Test specific areas
npm run security:audit          # Vulnerability scanning
npm run security:dependencies   # Dependency analysis
npm run security:lockfile        # Lock file integrity
npm run secrets:scan            # Secret scanning
```

### CI/CD Integration

All security checks run automatically:
- On every push to main/develop
- On every pull request
- Daily scheduled scan
- Before every deployment

## 📋 Best Practices

### Dependency Management

1. **Regular Updates**: Keep dependencies current
2. **Security Review**: Vet new packages carefully
3. **Minimal Dependencies**: Use only what's needed
4. **Pin Versions**: Avoid wildcards in production
5. **Monitor Sources**: Use trusted npm registries

### Development Workflow

1. **Pre-commit Hooks**: Run security checks locally
2. **Pull Request Reviews**: Security team approval
3. **Staging Testing**: Verify updates safely
4. **Rollback Plans**: Quick revert capability

### Production Deployment

1. **Security Gates**: Block if critical issues
2. **Automated Scanning**: Pre-deployment checks
3. **Monitoring**: Post-deployment surveillance
4. **Incident Response**: Quick response capability

## 🔗 Resources

### Security Tools

- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit)
- [Snyk](https://snyk.io/)
- [GitHub Dependabot](https://docs.github.com/en/code-security/dependabot)
- [OWASP Dependency Check](https://owasp.org/www-project-dependency-check/)

### License Resources

- [Choose a License](https://choosealicense.com/)
- [OSI Approved Licenses](https://opensource.org/licenses)
- [SPDX License List](https://spdx.org/licenses/)

### Security Best Practices

- [npm Security Best Practices](https://docs.npmjs.com/cli/v8/using-npm/security)
- [Node.js Security](https://nodejs.org/en/docs/guides/security/)
- [OWASP Supply Chain Security](https://owasp.org/www-project-supply-chain-security/)

---

## 📞 Support

For dependency security issues:

1. **Run local checks**: `npm run security:full`
2. **Review CI/CD results**: Check GitHub Actions
3. **Monitor alerts**: Watch for security notifications
4. **Contact security team**: For critical issues

Remember: Dependency security is an ongoing process requiring continuous monitoring and proactive management.
