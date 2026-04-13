@echo off
REM Apply RLS Optimizations to DesignOS Database
REM This script applies optimized RLS policies to fix performance warnings

echo 🔧 Applying RLS optimizations to fix Supabase linting warnings...

REM Check if DATABASE_URL is set
if "%DATABASE_URL%"=="" (
    echo ❌ DATABASE_URL environment variable is not set
    echo Please set DATABASE_URL and run again
    exit /b 1
)

echo 📊 Database: %DATABASE_URL:~0,50%...
echo.

REM Apply the optimization script
echo 🚀 Applying optimized RLS policies...
psql "%DATABASE_URL%" -f prisma\optimize-rls-policies.sql

if %errorlevel% equ 0 (
    echo ✅ RLS optimizations applied successfully!
    echo.
    echo 🎯 Performance improvements:
    echo    • Fixed auth function calls (auth.uid() → (select auth.uid()))
    echo    • Combined duplicate permissive policies
    echo    • Removed duplicate indexes
    echo    • Optimized policy execution plans
    echo.
    echo 📋 Tables optimized:
    echo    • data_requests, replicate_generations, replicate_images
    echo    • ai_generations, ai_providers, components
    echo    • users, organizations, projects, comments
    echo    • And all other tables with RLS policies
    echo.
    echo 🛡️ Security maintained:
    echo    • User data isolation preserved
    echo    • Service role access maintained
    echo    • Public access controls intact
    echo    • Organization-level security preserved
    echo.
    echo ⚡ Performance benefits:
    echo    • Reduced policy execution overhead
    echo    • Eliminated duplicate index maintenance
    echo    • Optimized query planning
    echo    • Better caching for auth function calls
) else (
    echo ❌ Failed to apply RLS optimizations
    echo Please check the error message above
    exit /b 1
)

echo.
echo 🔄 Next steps:
echo 1. Test your application functionality
echo 2. Run Supabase database linter again to verify fixes
echo 3. Monitor query performance in production
echo.
