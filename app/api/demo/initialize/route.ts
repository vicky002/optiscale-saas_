import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user already has demo data
    const { data: existingCampaign } = await supabase
      .from("campaigns")
      .select("id")
      .eq("user_id", user.id)
      .eq("name", "Demo Campaign")
      .single()

    if (existingCampaign) {
      return NextResponse.json({ message: "Demo data already exists", campaignId: existingCampaign.id })
    }

    const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user.id).single()

    if (!userData?.organization_id) {
      return NextResponse.json({ error: "Organization not found" }, { status: 400 })
    }

    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .insert({
        organization_id: userData.organization_id,
        user_id: user.id,
        name: "Demo Campaign",
        description: "Explore OptiScale with pre-enriched demo leads. See what enriched profiles look like.",
        source_type: "csv",
        total_leads: 5,
        processed_leads: 4,
        failed_leads: 0,
        status: "active",
      })
      .select()
      .single()

    if (campaignError) throw campaignError

    // Create demo leads
    const demoLeads = [
      {
        profile_url: "https://linkedin.com/in/sarahchen",
        full_name: "Sarah Chen",
        first_name: "Sarah",
        last_name: "Chen",
        job_title: "VP of Engineering",
        company_name: "TechCorp",
        location: "San Francisco, CA",
        email: "sarah.chen@techcorp.com",
        phone: "+1-415-555-0123",
        interest_level: "hot",
        quality_score: 92,
        ai_summary:
          "Technical leader with 15+ years in cloud infrastructure. Actively evaluating new tools to scale team.",
        recommended_approach: "Lead with ROI data and technical deep-dive.",
        status: "completed",
        credits_used: 5,
      },
      {
        profile_url: "https://linkedin.com/in/michaelpatel",
        full_name: "Michael Patel",
        first_name: "Michael",
        last_name: "Patel",
        job_title: "CTO",
        company_name: "DataFlow",
        location: "Austin, TX",
        email: "michael@dataflow.io",
        phone: "+1-512-555-0145",
        interest_level: "warm",
        quality_score: 88,
        ai_summary: "Focused on AI/ML infrastructure scaling. Company just raised Series B funding.",
        recommended_approach: "Emphasize cost savings and scalability.",
        status: "completed",
        credits_used: 5,
      },
      {
        profile_url: "https://linkedin.com/in/rachelthompson",
        full_name: "Rachel Thompson",
        first_name: "Rachel",
        last_name: "Thompson",
        job_title: "VP of Marketing",
        company_name: "GrowthLabs",
        location: "Boston, MA",
        email: "rachel.t@growthlabs.com",
        phone: "+1-617-555-0167",
        interest_level: "hot",
        quality_score: 94,
        ai_summary: "B2B marketing leader focused on demand generation and lead quality.",
        recommended_approach: "Speak to lead quality and pipeline efficiency.",
        status: "completed",
        credits_used: 6,
      },
      {
        profile_url: "https://linkedin.com/in/davidkim",
        full_name: "David Kim",
        first_name: "David",
        last_name: "Kim",
        job_title: "Head of Sales",
        company_name: "SalesForce Pro",
        location: "Seattle, WA",
        email: "david.kim@salesforcepro.com",
        phone: "+1-206-555-0189",
        interest_level: "warm",
        quality_score: 85,
        ai_summary: "Managing 50+ person sales team. Looking for tools to improve team efficiency.",
        recommended_approach: "Focus on time savings and conversion improvements.",
        status: "completed",
        credits_used: 5,
      },
      {
        profile_url: "https://linkedin.com/in/pending-lead",
        full_name: "John Pending",
        first_name: "John",
        last_name: "Pending",
        job_title: "Director of Operations",
        company_name: "Sample Corp",
        location: "New York, NY",
        status: "pending",
        credits_used: 0,
      },
    ]

    const leadsToInsert = demoLeads.map((lead) => ({
      ...lead,
      organization_id: userData.organization_id,
      campaign_id: campaign.id,
    }))

    const { error: leadsError } = await supabase.from("leads").insert(leadsToInsert)

    if (leadsError) throw leadsError

    return NextResponse.json({
      success: true,
      campaignId: campaign.id,
      message: "Demo data created successfully",
    })
  } catch (error) {
    console.error("Demo initialization error:", error)
    return NextResponse.json({ error: "Failed to initialize demo data" }, { status: 500 })
  }
}
