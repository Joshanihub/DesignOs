# Security Guidelines for DesignOS

## 🚨 Critical Security Practices

### 1. Environment Variables & API Keys
- **NEVER** commit actual API keys to version control
- Use `.env.example` as a template with placeholder values only
- Store actual keys in `.env.keys` (add to `.gitignore`)
- In production, use proper environment variable management

### 2. Authentication Security
- Use custom JWT authentication with proper session management
- Implement rate limiting on auth endpoints
- Validate all user inputs
- Use HTTPS in production

### 3. Database Security
- Use parameterized queries to prevent SQL injection
- Implement proper database connection pooling
- Use read replicas for heavy queries
- Regular database backups

### 4. API Security
- Validate all incoming data
- Implement rate limiting
- Use CORS properly
- Sanitize all user inputs
- Implement proper error handling

### 5. File Upload Security
- Validate file types and sizes
- Scan uploads for malware
- Store uploads outside web root
- Use secure file naming

## 🔒 Security Checklist

### Development
- [ ] No real API keys in code
- [ ] Proper input validation
- [ ] Error handling doesn't leak info
- [ ] HTTPS in development
- [ ] Security headers configured

### Production
- [ ] Environment variables set
- [ ] Rate limiting enabled
- [ ] Monitoring enabled
- [ ] Backup strategy
- [ ] Security scanning

## 🛡️ Implemented Security Measures

### Input Validation
- Zod schemas for API validation
- SQL injection prevention with Prisma
- XSS protection with proper escaping
- CSRF protection with Next.js

### Authentication
- Custom JWT with bcrypt password hashing
- Session management via httpOnly cookies
- OAuth (Google, GitHub) with PKCE + state verification
- Protected routes via middleware
- Role-based access via organizations

### API Security
- Rate limiting
- CORS configuration
- Webhook signature verification
- Error sanitization

## 📋 Security Files

- `.env.example` - Template (safe to commit)
- `.env.keys` - Actual keys (NEVER commit)
- `config/production.template.json` - Production config template
- `scripts/setup-security.sh` - Security setup script

## 🚨 Incident Response

If security breach occurs:
1. Immediately rotate all API keys
2. Review audit logs
3. Patch vulnerabilities
4. Notify affected users
5. Document lessons learned

## 🔍 Security Tools

- Regular dependency updates
- Security scanning (npm audit)
- Code analysis (ESLint security rules)
- Penetration testing
