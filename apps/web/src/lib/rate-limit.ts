// Simple rate limiting implementation for testing
export const rateLimit = async (identifier: string, limit: number, window: number) => {
  // Mock implementation - in production this would use Redis or similar
  return { success: true }
}
