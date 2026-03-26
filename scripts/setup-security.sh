#!/bin/bash

# Security Setup Script for DesignOS
# This script helps secure the application by setting up proper environment variables

echo "🔒 Setting up security for DesignOS..."

# Create secure directories
mkdir -p scripts/security
mkdir -p config

# Create .env.keys file for storing actual keys (this should never be committed)
cat > .env.keys << 'EOF'
# SECURITY WARNING: This file contains actual API keys and secrets
# NEVER commit this file to version control
# Add this file to .gitignore immediately

# Copy your actual values here:
# DATABASE_URL="postgresql://username:password@localhost:5432/nexaforge"
# NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your_actual_key"
# CLERK_SECRET_KEY="your_actual_secret"
# NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
# NEXT_PUBLIC_SUPABASE_ANON_KEY="your_actual_key"
# SUPABASE_SERVICE_ROLE_KEY="your_actual_key"
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_your_actual_key"
# STRIPE_SECRET_KEY="sk_test_your_actual_secret"
# STRIPE_WEBHOOK_SECRET="whsec_your_actual_webhook_secret"
# ANTHROPIC_API_KEY="sk-ant-api03-your_actual_key"
# OPENAI_API_KEY="sk-your_actual_key"
# REPLICATE_API_TOKEN="r8_your_actual_token"
# UPSTASH_REDIS_REST_URL="https://your-redis.upstash.io"
# UPSTASH_REDIS_REST_TOKEN="your_actual_token"
# VERCEL_URL="your-app.vercel.app"
EOF

# Create production config template
cat > config/production.template.json << 'EOF'
{
  "database": {
    "url": "DATABASE_URL_HERE"
  },
  "auth": {
    "clerk": {
      "publishableKey": "CLERK_PUBLISHABLE_KEY_HERE",
      "secretKey": "CLERK_SECRET_KEY_HERE"
    }
  },
  "stripe": {
    "publishableKey": "STRIPE_PUBLISHABLE_KEY_HERE",
    "secretKey": "STRIPE_SECRET_KEY_HERE",
    "webhookSecret": "STRIPE_WEBHOOK_SECRET_HERE"
  },
  "ai": {
    "anthropic": "ANTHROPIC_API_KEY_HERE",
    "openai": "OPENAI_API_KEY_HERE",
    "replicate": "REPLICATE_API_TOKEN_HERE"
  }
}
EOF

echo "✅ Security setup complete!"
echo "📝 Next steps:"
echo "   1. Fill in .env.keys with your actual API keys"
echo "   2. Never commit .env.keys to version control"
echo "   3. Use environment variables in production"
echo "   4. Review the security guidelines in SECURITY.md"
