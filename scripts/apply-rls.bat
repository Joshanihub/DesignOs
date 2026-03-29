@echo off
REM Apply Row Level Security (RLS) Policies to DesignOS Database
REM This script applies comprehensive RLS policies to ensure data isolation

echo 🔒 Applying Row Level Security policies to DesignOS database...

REM Check if DATABASE_URL is set
if "%DATABASE_URL%"=="" (
    echo ❌ DATABASE_URL environment variable is not set
    exit /b 1
)

REM Apply RLS policies
echo 📝 Applying RLS policies...
psql "%DATABASE_URL%" -f prisma\row-level-security.sql

if %errorlevel% equ 0 (
    echo ✅ RLS policies applied successfully!
    echo.
    echo 🛡️ Security features enabled:
    echo    • User data isolation (users can only access their own data)
    echo    • Organization-level access control
    echo    • Audit logging for sensitive operations
    echo    • Performance indexes for RLS queries
    echo.
    echo 📊 Tables with RLS enabled:
    echo    • users, organizations, projects, designs, components
    echo    • templates, ai_generations, comments, analytics
    echo    • billing, sessions, user_api_keys, organization_members
    echo    • audit_logs, usage_logs, provider_health_logs, request_logs
) else (
    echo ❌ Failed to apply RLS policies
    exit /b 1
)
