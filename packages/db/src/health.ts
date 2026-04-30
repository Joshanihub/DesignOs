import { PrismaClient } from '@prisma/client'

// Skip database initialization during build
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || 
                      process.env.DISABLE_DB === 'true' ||
                      (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SUPABASE_URL)

export async function checkDatabaseHealth() {
  // Skip database health check during build time
  if (isBuildTime) {
    return { 
      status: 'building', 
      error: 'Database health check skipped during build',
      timestamp: new Date().toISOString()
    }
  }

  try {
    // Dynamic import to avoid bundling server-only dependencies in client code
    // Although this file itself should ideally only be used on the server.
    const { createServerClient } = await import('@supabase/ssr')
    const { cookies } = await import('next/headers')
    
    // We try to use the internal package if possible, but fallback to direct import
    // to avoid complex cross-package dependency issues during build.
    let supabase;
    try {
      const { createServerClient: createInternalClient } = await import('@designos/supabase/index-server');
      supabase = await createInternalClient();
    } catch (e) {
      const cookieStore = await cookies();
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        return { status: 'unhealthy', error: 'Missing environment variables', timestamp: new Date().toISOString() };
      }
      
      supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
          getAll() { return cookieStore.getAll(); },
          setAll(cookiesToSet: any[]) {
            try {
              cookiesToSet.forEach(({ name, value, options }: any) => cookieStore.set(name, value, options));
            } catch { /* ignore */ }
          },
        },
      });
    }

    const { error } = await supabase.from('users').select('count').limit(1)
    
    if (error) {
      return { 
        status: 'unhealthy', 
        error: error.message,
        timestamp: new Date().toISOString()
      }
    }
    
    return { status: 'healthy', timestamp: new Date().toISOString() }
  } catch (error) {
    return { 
      status: 'unhealthy', 
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }
  }
}
