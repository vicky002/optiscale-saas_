// Pricing tiers and features
export const PRICING_TIERS = {
  free: {
    name: "Free",
    price: 0,
    credits: 10,
    features: ["Basic profile enrichment", "CSV upload", "Email support", "10 leads per month"],
  },
  starter: {
    name: "Starter",
    price: 49,
    credits: 500,
    features: [
      "Everything in Free",
      "AI personality analysis",
      "Google Sheets integration",
      "Email & phone finding",
      "Priority support",
      "500 leads per month",
    ],
  },
  pro: {
    name: "Professional",
    price: 149,
    credits: 2000,
    features: [
      "Everything in Starter",
      "Bulk processing",
      "API access",
      "Custom AI prompts",
      "Dedicated support",
      "2,000 leads per month",
    ],
  },
  enterprise: {
    name: "Enterprise",
    price: null,
    credits: -1,
    features: [
      "Everything in Professional",
      "White-label solution",
      "Custom integrations",
      "SLA guarantee",
      "Dedicated account manager",
      "Unlimited leads",
    ],
  },
} as const

// Credit costs for different operations
export const CREDIT_COSTS = {
  PROFILE_ENRICHMENT: 1,
  EMAIL_FINDING: 0, // Included with profile enrichment
  PHONE_FINDING: 0, // Included with profile enrichment
  AI_ANALYSIS: 0, // Included with profile enrichment
} as const

// Lead status types
export const LEAD_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  ENRICHED: "enriched",
  FAILED: "failed",
} as const

// Campaign status types
export const CAMPAIGN_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  PAUSED: "paused",
} as const

// Interest levels
export const INTEREST_LEVELS = {
  HOT: "hot",
  WARM: "warm",
  COLD: "cold",
  UNKNOWN: "unknown",
} as const

// App routes
export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  CAMPAIGNS: "/campaigns",
  LEADS: "/leads",
  CREDITS: "/credits",
  ANALYTICS: "/analytics",
  SETTINGS: "/settings",
  PRICING: "/pricing",
  LOGIN: "/auth/login",
  SIGNUP: "/auth/sign-up",
} as const
