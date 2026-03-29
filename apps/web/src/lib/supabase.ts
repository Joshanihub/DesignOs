// Supabase client stub for realtime collaboration
// This would be replaced with actual Supabase configuration in production

export function createClient() {
  // Placeholder implementation
  return {
    channel: () => ({
      on: () => ({ subscribe: () => () => {} }),
      subscribe: () => () => {}
    }),
    from: () => ({
      select: () => ({ eq: () => ({ data: [] }) }),
      insert: () => ({ select: () => ({ data: [] }) }),
      update: () => ({ eq: () => ({ data: [] }) }),
      delete: () => ({ eq: () => ({ data: [] }) })
    })
  }
}

export const supabase = createClient()
