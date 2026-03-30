# Clerk-Supabase Integration for DesignOS

This document explains how to set up and use the Clerk-Supabase integration in DesignOS, providing secure, row-level data access with Clerk authentication.

## Overview

The integration allows you to:
- Use Clerk for authentication and user management
- Use Supabase as your database with automatic Row Level Security (RLS)
- Ensure users can only access their own data automatically
- Maintain existing Prisma schema while adding Supabase capabilities

## Architecture

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Clerk     │    │   DesignOS   │    │  Supabase   │
│  Auth       │───▶│  Application │───▶│  Database   │
│  Service    │    │              │    │  with RLS   │
└─────────────┘    └──────────────┘    └─────────────┘
```

## Setup Instructions

### 1. Environment Variables

Add these to your `.env` file:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Clerk Configuration (already exists)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your-clerk-publishable-key"
CLERK_SECRET_KEY="your-clerk-secret-key"
```

### 2. Clerk Dashboard Setup

1. Go to Clerk Dashboard
2. Navigate to **Integrations** → **Supabase**
3. **Activate Supabase integration**
4. Copy the Clerk domain shown

### 3. Supabase Dashboard Setup

1. Go to Supabase Dashboard
2. Navigate to **Authentication** → **Sign In / Up**
3. **Add provider** → Select **Clerk**
4. Paste the Clerk domain from step 2
5. Save the configuration

### 4. Apply Row Level Security (RLS)

Run the RLS setup script in Supabase SQL Editor:

```bash
# Run the setup script
npx tsx scripts/setup-clerk-supabase.ts
```

Or manually:
1. Open `prisma/clerk-supabase-rls.sql`
2. Copy the entire content
3. Paste in Supabase SQL Editor
4. Run the script

### 5. Migrate Existing Data

After RLS is enabled, run the migration script:

1. Open `prisma/update-existing-records.sql`
2. Copy the content
3. Paste in Supabase SQL Editor
4. Run the script

## Usage Examples

### Client-side Usage

```tsx
'use client'

import { useAuthenticatedSupabase } from '@/hooks/use-supabase'

function MyComponent() {
  const { client, user, isAuthenticated } = useAuthenticatedSupabase()

  async function loadData() {
    // RLS automatically filters data for the current user
    const { data, error } = await client
      .from('projects')
      .select('*')
    
    // Only returns projects belonging to the current user
  }

  async function createProject(name: string) {
    // user_id is automatically set by database default
    const { data, error } = await client
      .from('projects')
      .insert({ name })
      .select()
      .single()
  }

  // ... rest of component
}
```

### Server-side Usage

```tsx
import { createClerkSupabaseClientServer } from '@/lib/supabase/clerk-supabase'

export default async function ServerComponent() {
  const { client, userId } = await createClerkSupabaseClientServer()
  
  const { data: projects } = await client
    .from('projects')
    .select('*')
  
  // Automatically filtered for authenticated user
}
```

### API Route Usage

```tsx
import { createClerkSupabaseClientServer } from '@/lib/supabase/clerk-supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { client, userId } = await createClerkSupabaseClientServer(request)
  
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const { data: projects } = await client
    .from('projects')
    .select('*')
  
  return NextResponse.json({ projects })
}
```

## RLS Policy Structure

The integration creates policies that:

1. **User Isolation**: Users can only access their own data
2. **Automatic Filtering**: No need to add `WHERE user_id = ?` in queries
3. **Public Content**: Published projects are publicly readable
4. **System Access**: Admin functions can access all data when needed

### Example RLS Policy

```sql
CREATE POLICY "Users can view their own projects" ON "public"."projects"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);
```

## Available Tables with RLS

All user-specific tables have RLS enabled:

- `projects`
- `project_versions`
- `comments`
- `ai_generations`
- `user_api_keys`
- `user_consent`
- `data_requests`
- `gallery_designs`
- `project_collaborators`
- `shuffle_history`

## Testing the Integration

Run the test script to verify everything is working:

```bash
npx tsx scripts/test-clerk-supabase.ts
```

Or use the example component:

```tsx
import { ClerkSupabaseExample } from '@/components/examples/clerk-supabase-example'

function App() {
  return <ClerkSupabaseExample />
}
```

## Security Features

### Automatic Security

- **Row Level Security**: Users can only access their own data
- **JWT Validation**: Clerk tokens are validated on every request
- **No Manual Filtering**: Database handles security automatically
- **Public Content Control**: Explicit policies for public access

### Best Practices

1. **Always use authenticated client** for user data
2. **Never trust client-side filters** - RLS handles security
3. **Use service role key** only for admin operations
4. **Test with multiple users** to verify isolation
5. **Monitor RLS performance** with indexes

## Migration from Prisma Only

You can gradually migrate:

1. **Phase 1**: Add Supabase alongside Prisma (current state)
2. **Phase 2**: Use Supabase for new features
3. **Phase 3**: Migrate existing features one by one
4. **Phase 4**: Remove Prisma if no longer needed

### Hybrid Approach

```tsx
// Use Prisma for existing features
import { prisma } from '@/lib/prisma'

// Use Supabase for new features
import { useAuthenticatedSupabase } from '@/hooks/use-supabase'
```

## Troubleshooting

### Common Issues

1. **"No rows returned"** - Check RLS policies are enabled
2. **"Permission denied"** - Verify Clerk integration in Supabase
3. **"user_id is null"** - Run migration script for existing data
4. **"JWT invalid"** - Check Clerk secret key

### Debug Commands

```sql
-- Check RLS is enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Check policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public';

-- Test current user in Supabase
SELECT auth.jwt() as current_jwt;
```

## Performance Considerations

1. **Indexes**: User ID indexes are automatically created
2. **Query Optimization**: RLS adds WHERE clauses automatically
3. **Connection Pooling**: Use Supabase connection pooling
4. **Caching**: Consider Redis for frequently accessed data

## Next Steps

1. **Complete the setup** by running all scripts
2. **Test with multiple users** to verify isolation
3. **Update existing components** to use Supabase
4. **Monitor performance** and add caching as needed
5. **Consider webhooks** for user synchronization

## Support

- **Clerk Documentation**: https://clerk.com/docs
- **Supabase Documentation**: https://supabase.com/docs
- **DesignOS Issues**: Create an issue in the repository

## Security Notes

- This integration provides defense in depth
- RLS policies are enforced at the database level
- Clerk tokens are cryptographically signed
- No sensitive data is exposed to clients
- All access is logged and auditable
