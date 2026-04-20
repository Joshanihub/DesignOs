---
name: database-rls
applies-to: all database schema changes and new table creation
priority: CRITICAL - RLS must be enabled before any data is inserted
---

# Database & RLS Skill

Every new database table in DesignOS requires RLS enabled before use.
This is non-negotiable. A table without RLS is a security breach waiting to happen.

## WHEN ADDING A NEW TABLE - ALWAYS DO ALL THREE

```sql
-- 1. Add to Prisma schema (prisma/schema.prisma)
-- 2. Run migration: npm run db:migrate
-- 3. Enable RLS in Supabase IMMEDIATELY after migration:

ALTER TABLE new_table_name ENABLE ROW LEVEL SECURITY;

-- Users can only see their own rows
CREATE POLICY "users_own_data" ON new_table_name
  USING (user_id = auth.uid());

-- Users can only insert their own rows
CREATE POLICY "users_insert_own" ON new_table_name
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can only update their own rows
CREATE POLICY "users_update_own" ON new_table_name
  FOR UPDATE USING (user_id = auth.uid());

-- Users can only delete their own rows
CREATE POLICY "users_delete_own" ON new_table_name
  FOR DELETE USING (user_id = auth.uid());
```

## RLS POLICIES BY TABLE TYPE

```sql
-- PRIVATE tables (user owns exclusively):
-- projects, project_versions, shuffle_versions, ai_generations, assets, agent_tasks
-- Policy: user_id = auth.uid()

-- SHARED tables (org members can access):
-- projects (when organizationId is set)
CREATE POLICY "org_member_access" ON projects
  USING (
    user_id = auth.uid()
    OR organization_id IN (
      SELECT org_id FROM organization_members
      WHERE user_id = auth.uid()
    )
  );

-- PUBLIC READ tables (anyone can read, only owner can write):
-- gallery_designs, published project pages
CREATE POLICY "gallery_public_read" ON gallery_designs
  FOR SELECT USING (true);

CREATE POLICY "gallery_owner_write" ON gallery_designs
  FOR ALL USING (author_id = auth.uid());

-- ALWAYS test RLS by logging in as a second account
-- and attempting to access first account's resources.
-- Must return 0 rows, never the data.
```

## PRISMA SCHEMA RULES

```prisma
// Every model must have:
// - id using @default(cuid()) - never autoincrement, never uuid()
// - createdAt DateTime @default(now())
// - updatedAt DateTime @updatedAt (on mutable models)
// - Proper indexes for every field used in WHERE or ORDER BY

model ExampleModel {
  id          String   @id @default(cuid())
  name        String
  userId      String
  deletedAt   DateTime?           // all user-facing tables need soft delete
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])   // composite index for "my items sorted by date"
  @@index([deletedAt])           // for filtering out soft-deleted items efficiently
}
```

## MIGRATION WORKFLOW

```bash
# Development: create and apply migration
npm run db:migrate --name describe_the_change

# Generate updated client types
npx prisma generate

# View current schema state
npx prisma studio

# Production: apply pending migrations (runs automatically on Vercel via postbuild)
npx prisma migrate deploy

# If a migration fails in production:
# 1. Check prisma migrate status
# 2. Fix the migration file
# 3. Mark as applied if already run: npx prisma migrate resolve --applied migration_name
```

## SUPABASE REALTIME

For collaborative features, subscribe to table changes via Supabase Realtime.
Only subscribe to tables the user has RLS access to - Supabase enforces RLS on Realtime too.

```typescript
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! // anon key is safe here - RLS protects the data
)

// Subscribe to changes on a specific project
const channel = supabase
  .channel(`project:${projectId}`)
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "projects", filter: `id=eq.${projectId}` },
    (payload) => {
      // payload.new has the updated row
      // payload.old has the previous row
      // payload.eventType is INSERT, UPDATE, or DELETE
      handleProjectUpdate(payload)
    }
  )
  .subscribe()

// Always unsubscribe on component unmount
return () => supabase.removeChannel(channel)
```

## PERFORMANCE: INDEXES AND QUERY OPTIMIZATION

Before writing any query, think about what indexes support it.
A query without an index on a large table is a production incident waiting to happen.

Rules:
- Every foreign key field should be indexed
- Every field used in a WHERE clause filter should be indexed
- Composite indexes for common query patterns like (userId, createdAt)
- Never use findMany without a reasonable take limit (20 max for user-facing)
- Use select to fetch only the fields needed - never select * by default
- Use include with specific select to avoid over-fetching related records

## DATABASE CONNECTION

```typescript
// lib/db/index.ts - singleton pattern prevents connection pool exhaustion
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```

## SUPABASE FRAMEWORK CONNECTION

Always use Supabase framework variables for database connections - NEVER use direct connection strings.

```typescript
const getSupabaseFrameworkConnection = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Supabase framework variables must be set')
  }
  
  const projectId = supabaseUrl.replace('https://', '').replace('.supabase.co', '')
  return `postgresql://postgres.${projectId}:${serviceRoleKey}@aws-0-ap-south-1.pooler.supabase.co:6543/postgres`
}
```

## CRITICAL RULE: Database-Code Alignment

ALL PROJECT CHANGES MUST CONSIDER DATABASE IMPACT AND ALIGNMENT

### When Adding New Features:
1. Check Database Impact First
2. Update Prisma Schema First
3. Create Database Migration Script
4. Update Database Alignment Script
5. Test Database Operations

### Database Schema Standards:
- Database: snake_case (user_id, created_at)
- Prisma: camelCase with @map annotations for snake_case database columns
- Tables: plural nouns (users, projects)
- Columns: descriptive names (ai_generations_used)
- IDs: UUID with gen_random_uuid() default
- Timestamps: timestamp without time zone
- JSON: JSON type (not JSONB unless needed)
- Arrays: ARRAY for list fields
- Booleans: BOOLEAN with proper defaults

### Migration Script Template:
```sql
-- Migration: [feature-name].sql
-- Description: [What this migration does]
-- Author: [Developer name]
-- Date: [Date created]

-- Step 1: Add new tables/columns
CREATE TABLE IF NOT EXISTS new_table (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- other columns
    created_at TIMESTAMP DEFAULT NOW()
);

-- Step 2: Modify existing tables
ALTER TABLE existing_table 
ADD COLUMN new_column VARCHAR(255);

-- Step 3: Add constraints
ALTER TABLE existing_table 
ADD CONSTRAINT fk_constraint_name 
FOREIGN KEY (column_id) REFERENCES other_table(id);

-- Step 4: Add indexes
CREATE INDEX idx_table_column ON existing_table(column_name);

-- Step 5: Data migration (if needed)
UPDATE existing_table SET new_column = 'default_value' WHERE new_column IS NULL;

-- Verification
SELECT 'Migration completed successfully' as status;
```
