# Security Policy

## 🔒 Security Overview

MicroPony is designed with security as a first-class concern. This document outlines our security practices and how to report vulnerabilities.

## 🛡️ Security Features

### Environment Variable Protection
- **All sensitive data** is stored in environment variables
- **No hardcoded secrets** in source code
- **Example files** provided with placeholder values
- **Production secrets** are never committed to git

### Authentication & Authorization
- **Webhook authentication** between local daemon and Vercel API
- **Supabase Row Level Security (RLS)** for database access
- **API key rotation** supported for all social media platforms
- **Service role keys** used for backend operations

### Data Protection
- **Encrypted storage** via Supabase
- **HTTPS-only** communication
- **Input validation** on all API endpoints
- **Error handling** that doesn't expose sensitive information

## 🔑 Secrets Management

### Required Environment Variables

#### Vercel App (.env)
```bash
# Database (REQUIRED)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Security (REQUIRED)
WEBHOOK_SECRET=your-secure-webhook-secret

# Social Media (OPTIONAL - only add platforms you want to use)
TWITTER_API_KEY=your-twitter-key
TWITTER_API_SECRET=your-twitter-secret
THREADS_APP_ID=your-threads-app-id
LINKEDIN_CLIENT_ID=your-linkedin-client-id
BLUESKY_HANDLE=your-handle.bsky.social
```

#### Local Daemon (.env)
```bash
# File System (REQUIRED)
WATCH_DIR=./watch

# Database (REQUIRED)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# API Communication (REQUIRED)
VERCEL_URL=your-app.vercel.app
WEBHOOK_SECRET=your-secure-webhook-secret
```

### Security Best Practices

#### ✅ DO:
- Use strong, unique passwords for all services
- Rotate API keys regularly
- Use different webhook secrets for dev/prod
- Monitor access logs regularly
- Keep dependencies updated
- Use HTTPS for all communications

#### ❌ DON'T:
- Commit `.env` files to git
- Share API keys in chat/email
- Use the same secrets across environments
- Log sensitive information
- Use weak webhook secrets
- Run daemon as root user

## 🚨 Vulnerability Reporting

If you discover a security vulnerability, please report it responsibly:

### How to Report
1. **Email**: [Create an issue on GitHub](https://github.com/your-username/micropony/issues) with the `security` label
2. **Include**: 
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

### What to Expect
- **Acknowledgment** within 48 hours
- **Assessment** within 7 days
- **Fix timeline** provided based on severity
- **Credit** in release notes (if desired)

### Severity Levels
- **Critical**: Remote code execution, data breach
- **High**: Authentication bypass, privilege escalation
- **Medium**: Information disclosure, denial of service
- **Low**: Minor information leaks, non-security bugs

## 🔄 Security Updates

### Automated Security
- **Dependabot** enabled for dependency updates
- **GitHub Security Advisories** monitored
- **Regular audits** of dependencies

### Manual Security Reviews
- **Code reviews** for all security-related changes
- **Penetration testing** for major releases
- **Third-party audits** for critical components

## 📋 Security Checklist for Contributors

Before submitting code:

- [ ] No hardcoded secrets or credentials
- [ ] Environment variables used for all configuration
- [ ] Input validation on all user inputs
- [ ] Error handling doesn't expose sensitive data
- [ ] Dependencies are up-to-date
- [ ] No new security warnings from linters

## 🔧 Security Configuration

### Supabase Security
```sql
-- Row Level Security enabled
ALTER TABLE podcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;

-- Public read access for published content
CREATE POLICY "Public read access for episodes" ON episodes
  FOR SELECT USING (published = true);
```

### Vercel Security Headers
```javascript
// Security headers in vercel.json
{
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" }
      ]
    }
  ]
}
```

## 📚 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Vercel Security](https://vercel.com/docs/security)
- [Node.js Security Checklist](https://blog.risingstack.com/node-js-security-checklist/)

## 🆔 Security Contact

For security-related questions or concerns:
- **GitHub Issues**: Use the `security` label
- **Response Time**: 48 hours for acknowledgment
- **Disclosure**: Coordinated disclosure preferred

---

**Remember**: Security is everyone's responsibility. When in doubt, err on the side of caution! 🛡️