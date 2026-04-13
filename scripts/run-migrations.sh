#!/bin/bash

# DesignOS Database Migration Runner
# This script runs all SQL migrations in order

set -e  # Exit on any error

echo "Starting DesignOS database migrations..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "Error: DATABASE_URL environment variable is not set"
    echo "Please set DATABASE_URL and run again"
    exit 1
fi

# Get database connection details
DB_HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\):.*/\1/p')
DB_PORT=$(echo $DATABASE_URL | sed -n 's/.*:\([0-9]*\)\/.*/\1/p')
DB_NAME=$(echo $DATABASE_URL | sed -n 's/.*\/\([^?]*\).*/\1/p')
DB_USER=$(echo $DATABASE_URL | sed -n 's/.*:\/\/\([^:]*\):.*/\1/p')

echo "Database: $DB_NAME on $DB_HOST:$DB_PORT"

# Function to run a single migration file
run_migration() {
    local migration_file=$1
    local migration_name=$(basename "$migration_file" .sql)
    
    echo "Running migration: $migration_name"
    
    # Check if migration already exists
    migration_exists=$(psql "$DATABASE_URL" -t -c "SELECT 1 FROM schema_migrations WHERE name = '$migration_name'" 2>/dev/null || echo "")
    
    if [ "$migration_exists" = "1" ]; then
        echo "Migration $migration_name already exists, skipping..."
        return 0
    fi
    
    # Run the migration
    if psql "$DATABASE_URL" -f "$migration_file"; then
        echo "Migration $migration_name completed successfully"
        
        # Record the migration
        psql "$DATABASE_URL" -c "INSERT INTO schema_migrations (name, executed_at) VALUES ('$migration_name', NOW()) ON CONFLICT (name) DO NOTHING" 2>/dev/null || true
        
        return 0
    else
        echo "Error running migration $migration_name"
        exit 1
    fi
}

# Create schema_migrations table if it doesn't exist
echo "Creating schema_migrations table if needed..."
psql "$DATABASE_URL" -c "
CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(255) PRIMARY KEY,
    executed_at TIMESTAMP DEFAULT NOW()
);
" 2>/dev/null || true

# Get migration files in order
MIGRATION_DIR="$(dirname "$0")/../prisma/migrations"
MIGRATION_FILES=($(ls "$MIGRATION_DIR"/*.sql 2>/dev/null | sort -V))

if [ ${#MIGRATION_FILES[@]} -eq 0 ]; then
    echo "No migration files found in $MIGRATION_DIR"
    exit 0
fi

echo "Found ${#MIGRATION_FILES[@]} migration files"

# Run each migration
for migration_file in "${MIGRATION_FILES[@]}"; do
    run_migration "$migration_file"
done

echo "All migrations completed successfully!"

# Show current migration status
echo -e "\nCurrent migration status:"
psql "$DATABASE_URL" -c "
SELECT 
    name as migration_name,
    executed_at as execution_time
FROM schema_migrations 
ORDER BY executed_at;
" 2>/dev/null || echo "Could not retrieve migration status"

echo -e "\nDatabase migration process completed!"
