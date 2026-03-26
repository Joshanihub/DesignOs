# Security: Secrets Management

This document outlines the security measures in place to prevent secrets from being committed to the repository.

## 🔒 Protection Mechanisms

### 1. Git Hooks
- **Pre-commit Hook**: Automatically scans staged files for secrets before allowing commits
- Located at: `.git/hooks/pre-commit`
- Blocks commits if potential secrets are detected

### 2. Automated Scanning
- **Script**: `scripts/scan-secrets.js`
- **NPM Scripts**:
  - `npm run secrets:scan` - Scan all tracked files
  - `npm run secrets:check` - Scan only staged files
  - `npm run pre-commit` - Run pre-commit checks manually

### 3. Gitignore Configuration
The `.gitignore` file prevents secret files from being tracked:
- All `.env*` files (except `.env.example`)
- Private keys and certificates
- Configuration files with secrets
- Build artifacts and cache directories

## 🚨 What Gets Detected

The scanner looks for these patterns:
- API keys (Google, AWS, OpenAI, Anthropic, etc.)
- Authentication tokens (GitHub, GitLab, Slack)
- Database connection strings
- Private keys and certificates
- Environment files (`.env` files except `.env.example`)
- Long alphanumeric strings (32+ chars)

## ✅ Best Practices

### For Development:
1. **Use `.env.example`** as a template for environment variables
2. **Create local `.env`** files for your development secrets
3. **Never commit** actual `.env` files
4. **Use environment variables** in production, not hardcoded secrets

### For Adding New Secrets:
1. **Add to `.env.example`** with placeholder values
2. **Document required variables** in the README
3. **Update the scanner** if new secret patterns are needed
4. **Test locally** before committing

## 🛠️ How to Use

### Checking for Secrets:
```bash
# Scan all tracked files
npm run secrets:scan

# Scan only staged files (used by pre-commit hook)
npm run secrets:check

# Manual pre-commit check
npm run pre-commit
```

### Bypassing (Emergency Only):
```bash
# Only if you're absolutely certain no secrets exist
git commit --no-verify
```

## 📋 Current Status

- ✅ Pre-commit hook installed and active
- ✅ Automated scanner configured
- ✅ Gitignore properly configured
- ✅ NPM scripts available
- ✅ No secrets currently detected in repository

## 🔄 Maintenance

- **Regular scans**: Run `npm run secrets:scan` periodically
- **Update patterns**: Add new secret patterns as services are added
- **Review dependencies**: Check for hardcoded secrets in new packages
- **Monitor commits**: Ensure pre-commit hook is working

## 🚨 Incident Response

If secrets are accidentally committed:
1. **Immediately remove** the secrets from the files
2. **Rotate the compromised secrets** (generate new API keys, tokens, etc.)
3. **Rewrite Git history** if necessary (contact team lead)
4. **Update scanner** to catch similar patterns in the future
5. **Document the incident** and lessons learned

## 📞 Contact

For security concerns or questions about secrets management:
- Review this document first
- Check the scanner patterns in `scripts/scan-secrets.js`
- Contact the development team for assistance
