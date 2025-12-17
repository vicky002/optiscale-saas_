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

    const formData = await request.formData()
    const file = formData.get("file") as File
    const campaignId = formData.get("campaign_id") as string

    if (!file || !campaignId) {
      return NextResponse.json({ error: "Missing file or campaign ID" }, { status: 400 })
    }

    const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user.id).single()

    if (!userData?.organization_id) {
      return NextResponse.json({ error: "Organization not found" }, { status: 400 })
    }

    const text = await file.text()
    const rows = text.split("\n").filter((row) => row.trim())

    if (rows.length < 2) {
      return NextResponse.json({ error: "CSV file is empty or has no data rows" }, { status: 400 })
    }

    const parseCSVLine = (line: string): string[] => {
      const result = []
      let current = ""
      let inQuotes = false

      for (let i = 0; i < line.length; i++) {
        const char = line[i]

        if (char === '"') {
          inQuotes = !inQuotes
        } else if (char === "," && !inQuotes) {
          result.push(current.trim())
          current = ""
        } else {
          current += char
        }
      }
      result.push(current.trim())
      return result
    }

    const headers = parseCSVLine(rows[0]).map((h) => h.toLowerCase().replace(/['"]/g, ""))

    const profileUrlIndex = headers.findIndex(
      (h) => h === "profile_url" || h === "linkedin_url" || h === "url" || h === "profileurl",
    )

    if (profileUrlIndex === -1) {
      return NextResponse.json(
        {
          error: "CSV must contain a 'profile_url', 'linkedin_url', or 'url' column",
        },
        { status: 400 },
      )
    }

    const firstNameIndex = headers.findIndex((h) => h === "first_name" || h === "firstname")
    const lastNameIndex = headers.findIndex((h) => h === "last_name" || h === "lastname")
    const companyIndex = headers.findIndex((h) => h === "company_name" || h === "company")
    const jobTitleIndex = headers.findIndex((h) => h === "job_title" || h === "title")

    const leads = []
    for (let i = 1; i < rows.length; i++) {
      const values = parseCSVLine(rows[i])
      const profileUrl = values[profileUrlIndex]?.trim().replace(/['"]/g, "")

      if (profileUrl && profileUrl.length > 0) {
        const lead: any = {
          profile_url: profileUrl,
          organization_id: userData.organization_id,
          campaign_id: campaignId,
          status: "pending",
        }

        if (firstNameIndex !== -1) lead.first_name = values[firstNameIndex]?.trim().replace(/['"]/g, "")
        if (lastNameIndex !== -1) lead.last_name = values[lastNameIndex]?.trim().replace(/['"]/g, "")
        if (companyIndex !== -1) lead.company_name = values[companyIndex]?.trim().replace(/['"]/g, "")
        if (jobTitleIndex !== -1) lead.job_title = values[jobTitleIndex]?.trim().replace(/['"]/g, "")

        leads.push(lead)
      }
    }

    if (leads.length === 0) {
      return NextResponse.json({ error: "No valid leads found in CSV" }, { status: 400 })
    }

    const { error: insertError } = await supabase.from("leads").insert(leads)

    if (insertError) {
      console.error("Insert error:", insertError)
      throw insertError
    }

    await supabase
      .from("campaigns")
      .update({
        total_leads: leads.length,
        status: "active",
      })
      .eq("id", campaignId)

    const baseUrl =
      process.env.NEXT_PUBLIC_URL || (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000")

    try {
      await fetch(`${baseUrl}/api/enrich/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaign_id: campaignId }),
      })
    } catch (enrichError) {
      console.error("Enrichment trigger error:", enrichError)
      // Don't fail the upload if enrichment fails to start
    }

    return NextResponse.json({ success: true, count: leads.length })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to upload leads",
      },
      { status: 500 },
    )
  }
}
