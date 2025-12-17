// Environment variable validation for production readiness
export function validateEnvironment() {
  const required = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "B2B_ENRICHMENT_API_KEY",
    "OPENAI_API_KEY",
    "NEXT_PUBLIC_URL",
  ]

  const missing = required.filter((key) => !process.env[key])

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`)
  }

  // Validate Stripe if billing is enabled
  if (process.env.STRIPE_SECRET_KEY) {
    const stripeRequired = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"]
    const stripeMissing = stripeRequired.filter((key) => !process.env[key])

    if (stripeMissing.length > 0) {
      console.warn(`Stripe billing partially configured. Missing: ${stripeMissing.join(", ")}`)
    }
  }

  return true
}

export function getEnvOrThrow(key: string): string {
  const value = process.env[key]
  if (!value) {
    throw new Error(`Environment variable ${key} is required but not set`)
  }
  return value
}

export function getEnvOrDefault(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue
}
