// Simple in-memory rate limiter for production
interface RateLimitStore {
  [key: string]: { count: number; resetAt: number }
}

const store: RateLimitStore = {}

export function rateLimit(
  identifier: string,
  limit = 100,
  windowMs = 60000, // 1 minute
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now()
  const key = identifier

  // Clean up expired entries
  if (store[key] && store[key].resetAt < now) {
    delete store[key]
  }

  // Initialize if doesn't exist
  if (!store[key]) {
    store[key] = {
      count: 0,
      resetAt: now + windowMs,
    }
  }

  // Increment count
  store[key].count++

  const allowed = store[key].count <= limit
  const remaining = Math.max(0, limit - store[key].count)

  return {
    allowed,
    remaining,
    resetAt: store[key].resetAt,
  }
}

// Middleware helper
export function checkRateLimit(userId: string, limit?: number) {
  const result = rateLimit(`user:${userId}`, limit)

  if (!result.allowed) {
    throw new Error("Rate limit exceeded. Please try again later.")
  }

  return result
}
