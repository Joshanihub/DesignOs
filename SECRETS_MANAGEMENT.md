# Secrets Management Guide

## Overview

DesignOS implements comprehensive secrets management to ensure security across development, CI/CD, and production environments. This guide covers all aspects of secrets handling, storage, and rotation.

## 🔐 Security Principles

1. **Never commit secrets to version control**
2. **Use environment variables for all sensitive data**
3. **Implement least privilege access**
4. **Regular secret rotation**
5. **Audit and monitor secret usage**

## � Directory Structure

```
DesignOS/
├── .env.example                    # Template for developers
├── .gitignore                      # Blocks all secret files
├── config/secrets/                 # Secure directory (gitignored)
│   ├── .env.local                 # Development secrets
│   └── .env.production            # Production secrets (encrypted)
├── scripts/
│   ├── setup-secrets.sh           # Bash setup script
│   ├── setup-secrets.ps1          # PowerShell setup script
│   └── scan-secrets.js            # Secret scanner
└── .github/
    └── workflows/
        ├── deploy.yml             # CI/CD with secret handling
        └── security-scan.yml      # Automated secret scanning
```

## 🚀 Environment Variables

### Required Environment Variables

#### Authentication & Session Management
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk public key
- `CLERK_SECRET_KEY` - Clerk secret key
- `CLERK_WEBHOOK_SECRET` - Clerk webhook verification
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL` - Sign-in page URL
- `NEXT_PUBLIC_CLERK_SIGN_UP_URL` - Sign-up page URL

#### Database & Storage
- `DATABASE_URL` - PostgreSQL connection string
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key

#### AI Provider Keys
- `ANTHROPIC_API_KEY` - Anthropic Claude API key
- `OPENAI_API_KEY` - OpenAI API key
- `GOOGLE_GENERATIVE_AI_API_KEY` - Google AI API key
- `OPENAI_ORG_ID` - OpenAI organization ID

#### Redis & Rate Limiting
- `UPSTASH_REDIS_REST_URL` - Upstash Redis URL
- `UPSTASH_REDIS_REST_TOKEN` - Upstash Redis token

#### Payment & Billing
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe public key
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook verification

#### Email & Communication
- `RESEND_API_KEY` - Resend email service key
- `SMTP_HOST` - SMTP server host
- `SMTP_PORT` - SMTP server port

#### Security & Encryption
- `ENCRYPTION_KEY` - Data encryption key (32 bytes)
- `JWT_SECRET` - JWT token signing secret
- `SESSION_SECRET` - Session management secret

#### Analytics & Monitoring
- `SENTRY_DSN` - Sentry error tracking DSN
- `GOOGLE_ANALYTICS_ID` - Google Analytics tracking ID

## 🛠️ Development Setup

### 1. Initialize Local Secrets

**Windows (PowerShell):**
```powershell
./scripts/setup-secrets.ps1
```

**Linux/Mac (Bash):**
```bash
./scripts/setup-secrets.sh
```

### 2. Configure Environment Variables

Edit `config/secrets/.env.local` with your actual API keys:

```bash
# Copy the template
cp config/secrets/.env.example config/secrets/.env.local

# Edit with your secrets
nano config/secrets/.env.local
```

### 3. Verify Setup

```bash
# Test secret scanning
npm run secrets:scan

# Check pre-commit hook
npm run secrets:check
```

## 🔄 CI/CD Integration

### GitHub Actions

The CI/CD pipeline automatically:

1. **Scans for secrets** on every push and pull request
2. **Blocks commits** containing potential secrets
3. **Uses encrypted secrets** for deployment
4. **Rotates secrets** based on schedule

### Secret Injection in CI/CD

```yaml
# .github/workflows/deploy.yml
- name: Inject Secrets
  env:
    DATABASE_URL: ${{ secrets.DATABASE_URL }}
    CLERK_SECRET_KEY: ${{ secrets.CLERK_SECRET_KEY }}
    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
    STRIPE_SECRET_KEY: ${{ secrets.STRIPE_SECRET_KEY }}
```

## 🔍 Secret Scanning

### Automated Scanning

The secret scanner detects:

- API keys (Google, AWS, OpenAI, Anthropic, Clerk, Stripe)
- Authentication tokens (GitHub, GitLab, Slack)
- Database connection strings
- Private keys and certificates
- Environment files
- Long alphanumeric strings (32+ chars)

### Manual Scanning

```bash
# Scan all tracked files
npm run secrets:scan

# Scan only staged files
npm run secrets:check

# Scan specific files
node scripts/scan-secrets.js file1.js file2.ts
```

### Emergency Bypass

```bash
# If you're certain no secrets are present
git commit --no-verify
```

## 🏗️ Production Deployment

### Vercel Environment Variables

1. **Navigate to Project Settings → Environment Variables**
2. **Add all required secrets** from the `.env.example` file
3. **Select appropriate environments** (Production, Preview, Development)
4. **Review and save**

### Environment-Specific Configuration

```typescript
// lib/env.ts
export const env = {
  // Public (client-side)
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
  
  // Server-side only
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY!,
  DATABASE_URL: process.env.DATABASE_URL!,
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY!,
} as const;
```

## 🔄 Secret Rotation

### Rotation Schedule

- **API Keys**: Every 90 days
- **Database Credentials**: Every 180 days
- **JWT Secrets**: Every 365 days
- **Encryption Keys**: Every 2 years

### Rotation Process

1. **Generate new secret**
2. **Update in development environment**
3. **Test thoroughly**
4. **Update production environment variables**
5. **Monitor for issues**
6. **Decommission old secret**

## � Incident Response

### If a Secret is Compromised

1. **Immediate Actions**
   - Revoke the compromised secret
   - Rotate all related secrets
   - Audit access logs
   - Notify security team

2. **Investigation**
   - Determine exposure scope
   - Review access patterns
   - Check for unauthorized usage
   - Document findings

3. **Prevention**
   - Review secret management practices
   - Update scanning patterns
   - Improve monitoring
   - Train team members

## � Monitoring & Auditing

### Secret Usage Monitoring

- Track API key usage patterns
- Monitor for unusual access
- Alert on excessive usage
- Log all secret access attempts

### Audit Trail

- All secret changes are logged
- CI/CD pipeline maintains audit logs
- Production access is tracked
- Regular security reviews conducted

## 🧪 Testing

### Security Testing

```bash
# Test secret scanning
npm run test:security

# Test environment variable validation
npm run test:env-validation

# Test secret rotation
npm run test:secret-rotation
```

## 📚 Best Practices

### Development

1. **Never hardcode secrets** in source code
2. **Use environment variables** for all sensitive data
3. **Commit `.env.example`** as documentation
4. **Add `.env` files** to `.gitignore`
5. **Use different secrets** for each environment

### Code Reviews

1. **Check for hardcoded secrets**
2. **Verify environment variable usage**
3. **Ensure proper secret handling**
4. **Review security implications**

### Deployment

1. **Use encrypted secrets** in CI/CD
2. **Validate all secrets** before deployment
3. **Monitor secret usage** post-deployment
4. **Have rollback plan** ready

## 🔗 Additional Resources

- [OWASP Secret Management](https://owasp.org/www-project-secrets/)
- [GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [Clerk Security Best Practices](https://clerk.com/docs/security)

---

## 📞 Support

For questions about secrets management:

1. **Review this documentation**
2. **Check the FAQ section**
3. **Contact the security team**
4. **Create a security issue**

Remember: Security is everyone's responsibility. When in doubt, ask for help!
