import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { B2BEnrichmentClient } from "@/lib/b2b-enrichment"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { lead_id } = await request.json()

    if (!lead_id) {
      return NextResponse.json({ error: "Missing lead_id" }, { status: 400 })
    }

    const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user.id).single()

    const { data: lead } = await supabase
      .from("leads")
      .select("*")
      .eq("id", lead_id)
      .eq("organization_id", userData?.organization_id)
      .single()

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 })
    }

    // Check credits
    const { data: org } = await supabase
      .from("organizations")
      .select("credits_remaining")
      .eq("id", userData?.organization_id)
      .single()

    if (!org || org.credits_remaining < 1) {
      return NextResponse.json({ error: "Insufficient credits" }, { status: 402 })
    }

    // Perform enrichment
    const apiKey = process.env.B2B_ENRICHMENT_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 })
    }

    const client = new B2BEnrichmentClient(apiKey)

    await supabase.from("leads").update({ status: "processing" }).eq("id", lead_id)

    const profileData = await client.getProfile(lead.profile_url)

    // Update lead
    const { data: updatedLead } = await supabase
      .from("leads")
      .update({
        full_name: profileData.data?.full_name,
        first_name: profileData.data?.first_name,
        last_name: profileData.data?.last_name,
        job_title: profileData.data?.job_title,
        headline: profileData.data?.headline,
        company_name: profileData.data?.company_name,
        industry: profileData.data?.industry,
        location: profileData.data?.location,
        profile_image_url: profileData.data?.profile_image_url,
        linkedin_id: profileData.data?.entity_urn,
        status: "enriched",
        enriched_at: new Date().toISOString(),
        credits_used: 1,
      })
      .eq("id", lead_id)
      .select()
      .single()

    // Deduct credit
    await supabase
      .from("organizations")
      .update({ credits_remaining: org.credits_remaining - 1 })
      .eq("id", userData?.organization_id)

    // Log transaction
    await supabase.from("credit_transactions").insert({
      organization_id: userData?.organization_id,
      user_id: user.id,
      lead_id: lead_id,
      amount: -1,
      transaction_type: "enrichment",
      description: "Profile enrichment",
    })

    return NextResponse.json({ data: updatedLead })
  } catch (error) {
    console.error("Single enrichment error:", error)
    return NextResponse.json({ error: "Failed to enrich lead" }, { status: 500 })
  }
}
