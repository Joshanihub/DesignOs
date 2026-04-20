'use client'

/**
 * useUnifiedAuth — reads from the global AuthProvider context.
 *
 * Auth state is fetched ONCE at app startup by <AuthProvider> (in layout.tsx)
 * and served from memory to all consumers. Calling this hook never triggers
 * a network request. The same hook API is preserved so all existing usages
 * work without changes.
 */
export { useAuth as useUnifiedAuth } from '@/components/providers/auth-provider'
