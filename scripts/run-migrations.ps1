# DesignOS Database Migration Runner (PowerShell)
# This script runs all SQL migrations in order

param(
    [string]$DatabaseUrl = $env:DATABASE_URL,
    [switch]$Force
)

# Exit on error
$ErrorActionPreference = "Stop"

Write-Host "Starting DesignOS database migrations..." -ForegroundColor Green

# Check if DATABASE_URL is set
if ([string]::IsNullOrEmpty($DatabaseUrl)) {
    Write-Host "Error: DATABASE_URL environment variable is not set" -ForegroundColor Red
    Write-Host "Please set DATABASE_URL and run again" -ForegroundColor Red
    exit 1
}

# Parse database connection details
try {
    $uri = [System.Uri]$DatabaseUrl
    $dbHost = $uri.Host
    $dbPort = $uri.Port
    $dbName = $uri.Segments[-1].Trim('/')
    $dbUser = $uri.UserInfo.Split(':')[0]
    
    Write-Host "Database: $dbName on $dbHost`:$dbPort" -ForegroundColor Cyan
}
catch {
    Write-Host "Error parsing DATABASE_URL: $_" -ForegroundColor Red
    exit 1
}

# Function to run a single migration file
function Run-Migration {
    param(
        [string]$MigrationFile
    )
    
    $migrationName = [System.IO.Path]::GetFileNameWithoutExtension($MigrationFile)
    Write-Host "Running migration: $migrationName" -ForegroundColor Yellow
    
    # Check if migration already exists
    try {
        $migrationExists = psql $DatabaseUrl -t -c "SELECT 1 FROM schema_migrations WHERE name = '$migrationName'" 2>$null
        
        if ($migrationExists -eq "1") {
            Write-Host "Migration $migrationName already exists, skipping..." -ForegroundColor Gray
            return $true
        }
    }
    catch {
        # Table might not exist yet, continue
    }
    
    # Run the migration
    try {
        $result = psql $DatabaseUrl -f $MigrationFile
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Migration $migrationName completed successfully" -ForegroundColor Green
            
            # Record the migration
            try {
                psql $DatabaseUrl -c "INSERT INTO schema_migrations (name, executed_at) VALUES ('$migrationName', NOW()) ON CONFLICT (name) DO NOTHING" 2>$null
            }
            catch {
                # Ignore recording errors
            }
            
            return $true
        }
        else {
            Write-Host "Error running migration $migrationName" -ForegroundColor Red
            return $false
        }
    }
    catch {
        Write-Host "Error running migration $migrationName`: $_" -ForegroundColor Red
        return $false
    }
}

# Function to create schema_migrations table
function New-MigrationTable {
    Write-Host "Creating schema_migrations table if needed..." -ForegroundColor Cyan
    
    try {
        psql $DatabaseUrl -c @"
CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(255) PRIMARY KEY,
    executed_at TIMESTAMP DEFAULT NOW()
);
"@ 2>$null
    }
    catch {
        Write-Host "Warning: Could not create schema_migrations table: $_" -ForegroundColor Yellow
    }
}

# Get migration files in order
$migrationDir = Join-Path $PSScriptRoot "..\prisma\migrations"
if (-not (Test-Path $migrationDir)) {
    Write-Host "Error: Migration directory not found: $migrationDir" -ForegroundColor Red
    exit 1
}

$migrationFiles = Get-ChildItem -Path $migrationDir -Filter "*.sql" | Sort-Object Name

if ($migrationFiles.Count -eq 0) {
    Write-Host "No migration files found in $migrationDir" -ForegroundColor Yellow
    exit 0
}

Write-Host "Found $($migrationFiles.Count) migration files" -ForegroundColor Cyan

# Create migration tracking table
New-MigrationTable

# Run each migration
$successCount = 0
foreach ($migrationFile in $migrationFiles) {
    if (Run-Migration -MigrationFile $migrationFile.FullName) {
        $successCount++
    }
    else {
        if (-not $Force) {
            Write-Host "Migration failed. Use -Force to continue despite errors." -ForegroundColor Red
            exit 1
        }
    }
}

Write-Host "Successfully ran $successCount/$($migrationFiles.Count) migrations" -ForegroundColor Green

# Show current migration status
Write-Host "`nCurrent migration status:" -ForegroundColor Cyan
try {
    $status = psql $DatabaseUrl -c @"
SELECT 
    name as migration_name,
    executed_at as execution_time
FROM schema_migrations 
ORDER BY executed_at;
"@
    Write-Host $status
}
catch {
    Write-Host "Could not retrieve migration status: $_" -ForegroundColor Yellow
}

Write-Host "`nDatabase migration process completed!" -ForegroundColor Green
