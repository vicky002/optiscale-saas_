import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { EnrichmentPipeline } from "@/lib/enrichment-pipeline"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { campaign_id, batch_size = 5 } = await request.json()

    if (!campaign_id) {
      return NextResponse.json({ error: "Missing campaign_id" }, { status: 400 })
    }

    // Get pending leads for this campaign
    const { data: leads } = await supabase
      .from("leads")
      .select("*, campaigns(organization_id)")
      .eq("campaign_id", campaign_id)
      .eq("status", "pending")
      .limit(batch_size)

    if (!leads || leads.length === 0) {
      return NextResponse.json({ message: "No pending leads" })
    }

    // Check if org has API keys configured
    const apiKey = process.env.B2B_ENRICHMENT_API_KEY
    const openaiKey = process.env.OPENAI_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: "B2B API key not configured" }, { status: 500 })
    }

    if (!openaiKey) {
      return NextResponse.json({ error: "OpenAI API key not configured" }, { status: 500 })
    }

    const pipeline = new EnrichmentPipeline(apiKey)
    const organizationId = leads[0].campaigns?.organization_id

    // Check credits
    const { data: org } = await supabase
      .from("organizations")
      .select("credits_remaining")
      .eq("id", organizationId)
      .single()

    if (!org || org.credits_remaining < leads.length * 3) {
      // 3 credits per lead (profile + email + phone)
      return NextResponse.json({ error: "Insufficient credits" }, { status: 402 })
    }

    let processed = 0
    let failed = 0

    // Process each lead through the full pipeline
    for (const lead of leads) {
      try {
        // Mark as processing
        await supabase.from("leads").update({ status: "processing" }).eq("id", lead.id)

        // Run full enrichment pipeline (matches n8n workflow)
        const enrichedData = await pipeline.enrich({
          profile_url: lead.profile_url,
          name: lead.full_name,
          company: lead.company_name,
          job_title: lead.job_title,
        })

        // Update lead with all enriched data
        await supabase
          .from("leads")
          .update({
            full_name: enrichedData.name,
            first_name: enrichedData.name.split(" ")[0],
            last_name: enrichedData.name.split(" ").slice(1).join(" "),
            job_title: enrichedData.job_title,
            company_name: enrichedData.company,
            industry: enrichedData.industry,
            location: enrichedData.location,
            profile_image_url: enrichedData.profile_image,
            email: enrichedData.email,
            phone: enrichedData.phone,
            phone_source: enrichedData.phone_source,
            company_phone: enrichedData.company_phone,
            ai_summary: enrichedData.summary,
            psychological_signals: enrichedData.psychological_signal,
            interest_level: enrichedData.interest_level,
            quality_score: enrichedData.score,
            recommended_approach: enrichedData.recommendation,
            outreach_text: enrichedData.outreach_text,
            status: "enriched",
            enriched_at: new Date().toISOString(),
            credits_used: 3, // profile + email + phone
          })
          .eq("id", lead.id)

        // Deduct credits (3 per lead)
        await supabase
          .from("organizations")
          .update({ credits_remaining: org.credits_remaining - 3 })
          .eq("id", organizationId)

        // Log credit transaction
        await supabase.from("credit_transactions").insert({
          organization_id: organizationId,
          campaign_id: campaign_id,
          lead_id: lead.id,
          amount: -3,
          transaction_type: "enrichment",
          description: "Full profile enrichment (profile + email + phone + AI)",
          metadata: {
            interest_level: enrichedData.interest_level,
            score: enrichedData.score,
          },
        })

        // Update campaign progress
        await supabase.rpc("increment_campaign_processed", {
          campaign_id: campaign_id,
        })

        processed++
      } catch (error: any) {
        console.error(`Error enriching lead ${lead.id}:`, error)

        await supabase
          .from("leads")
          .update({
            status: "failed",
            processing_errors: [{ error: error.message || String(error), timestamp: new Date().toISOString() }],
          })
          .eq("id", lead.id)

        await supabase.rpc("increment_campaign_failed", {
          campaign_id: campaign_id,
        })

        failed++
      }
    }

    return NextResponse.json({
      success: true,
      processed,
      failed,
      total: leads.length,
    })
  } catch (error: any) {
    console.error("Enrichment process error:", error)
    return NextResponse.json({ error: error.message || "Failed to process enrichment" }, { status: 500 })
  }
}
