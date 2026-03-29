#!/bin/bash

# Apply Row Level Security (RLS) Policies to DesignOS Database
# This script applies comprehensive RLS policies to ensure data isolation

echo "🔒 Applying Row Level Security policies to DesignOS database..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL environment variable is not set"
    exit 1
fi

# Apply RLS policies
echo "📝 Applying RLS policies..."
psql "$DATABASE_URL" -f prisma/row-level-security.sql

if [ $? -eq 0 ]; then
    echo "✅ RLS policies applied successfully!"
    echo ""
    echo "🛡️ Security features enabled:"
    echo "   • User data isolation (users can only access their own data)"
    echo "   • Organization-level access control"
    echo "   • Audit logging for sensitive operations"
    echo "   • Performance indexes for RLS queries"
    echo ""
    echo "📊 Tables with RLS enabled:"
    echo "   • users, organizations, projects, designs, components"
    echo "   • templates, ai_generations, comments, analytics"
    echo "   • billing, sessions, user_api_keys, organization_members"
    echo "   • audit_logs, usage_logs, provider_health_logs, request_logs"
else
    echo "❌ Failed to apply RLS policies"
    exit 1
fi
