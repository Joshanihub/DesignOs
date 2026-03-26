#!/bin/bash

# DesignOS Secrets Setup Script
# This script helps set up secure environment variables for development

set -e

SECRETS_DIR="config/secrets"
ENV_EXAMPLE="../../.env.example"
ENV_LOCAL="$SECRETS_DIR/.env.local"

echo "🔐 DesignOS Secrets Setup"
echo "========================"

# Check if secrets directory exists
if [ ! -d "$SECRETS_DIR" ]; then
    echo "❌ Secrets directory not found at $SECRETS_DIR"
    echo "Please run this script from the project root"
    exit 1
fi

# Check if .env.local already exists
if [ -f "$ENV_LOCAL" ]; then
    echo "⚠️  .env.local already exists at $ENV_LOCAL"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Setup cancelled"
        exit 1
    fi
fi

# Copy example file
if [ -f "$ENV_EXAMPLE" ]; then
    cp "$ENV_EXAMPLE" "$ENV_LOCAL"
    echo "✅ Copied .env.example to $ENV_LOCAL"
else
    echo "❌ .env.example not found at $ENV_EXAMPLE"
    exit 1
fi

# Set secure permissions
chmod 600 "$ENV_LOCAL"
echo "🔒 Set secure permissions (600) on $ENV_LOCAL"

echo ""
echo "🎯 Next Steps:"
echo "1. Edit $ENV_LOCAL with your actual API keys and secrets"
echo "2. Never commit this file to version control"
echo "3. Use environment variables in production deployments"
echo ""
echo "📝 Edit the file now:"
echo "   nano $ENV_LOCAL"
echo ""
echo "✅ Secrets setup complete!"
