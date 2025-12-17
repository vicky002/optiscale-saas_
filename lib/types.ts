export interface Organization {
  id: string
  name: string
  slug: string
  plan_tier: "free" | "starter" | "pro" | "enterprise"
  stripe_customer_id?: string
  stripe_subscription_id?: string
  credits_remaining: number
  credits_monthly_limit: number
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  email: string
  full_name?: string
  organization_id: string
  role: "admin" | "member" | "viewer"
  created_at: string
  last_login_at?: string
}

export interface Campaign {
  id: string
  organization_id: string
  user_id: string
  name: string
  description?: string
  source_type: "csv_upload" | "google_sheets" | "manual"
  source_file_url?: string
  google_sheet_id?: string
  total_leads: number
  processed_leads: number
  failed_leads: number
  status: "pending" | "processing" | "completed" | "failed" | "paused"
  settings: Record<string, any>
  created_at: string
  updated_at: string
  completed_at?: string
}

export interface Lead {
  id: string
  organization_id: string
  campaign_id: string
  profile_url: string
  linkedin_id?: string
  full_name?: string
  first_name?: string
  last_name?: string
  job_title?: string
  headline?: string
  company_name?: string
  company_url?: string
  company_linkedin_url?: string
  industry?: string
  location?: string
  profile_image_url?: string
  premium_badge: boolean
  email?: string
  phone?: string
  phone_source?: string
  contact_confidence?: "high" | "medium" | "low" | "none"
  company_phone?: string
  company_email?: string
  ai_summary?: string
  psychological_signals?: string
  interest_level?: "hot" | "warm" | "cold" | "unknown"
  quality_score?: number
  recommended_approach?: string
  outreach_text?: string
  activity_count: number
  recent_activities: any[]
  last_activity_date?: string
  status: "pending" | "processing" | "enriched" | "failed"
  enrichment_status: Record<string, any>
  processing_errors: any[]
  credits_used: number
  created_at: string
  updated_at: string
  enriched_at?: string
}

export interface CreditTransaction {
  id: string
  organization_id: string
  user_id?: string
  campaign_id?: string
  lead_id?: string
  amount: number
  transaction_type: string
  description?: string
  metadata: Record<string, any>
  created_at: string
}
