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

    const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user.id).single()

    if (!userData?.organization_id) {
      return NextResponse.json({ error: "Organization not found" }, { status: 400 })
    }

    const body = await request.json()
    const { profile_url, first_name, last_name, company_name, job_title, campaign_id } = body

    if (!profile_url) {
      return NextResponse.json({ error: "Profile URL is required" }, { status: 400 })
    }

    // Build full name if first and last name provided
    const full_name = first_name && last_name ? `${first_name} ${last_name}` : null

    const { data, error } = await supabase
      .from("leads")
      .insert({
        profile_url,
        first_name,
        last_name,
        full_name,
        company_name,
        job_title,
        campaign_id,
        organization_id: userData.organization_id,
        status: "pending",
      })
      .select()
      .single()

    if (error) throw error

    // Update campaign total leads count
    if (campaign_id) {
      const { data: campaign } = await supabase.from("campaigns").select("total_leads").eq("id", campaign_id).single()

      await supabase
        .from("campaigns")
        .update({
          total_leads: (campaign?.total_leads || 0) + 1,
          status: "active",
        })
        .eq("id", campaign_id)
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error("Lead creation error:", error)
    return NextResponse.json({ error: "Failed to create lead" }, { status: 500 })
  }
}
