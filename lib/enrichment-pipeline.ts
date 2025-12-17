// Enrichment pipeline matching n8n workflow
import { B2BEnrichmentAPI } from "./b2b-enrichment"

export interface EnrichmentInput {
  profile_url: string
  name?: string
  company?: string
  job_title?: string
}

export interface EnrichmentResult {
  profile_url: string
  name: string
  company: string
  job_title: string
  industry: string
  location: string
  profile_image: string
  score: number
  interest_level: "hot" | "warm" | "cold" | "unknown"
  summary: string
  psychological_signal: string
  recommendation: string
  outreach_text: string
  email: string | null
  phone: string | null
  phone_source: string | null
  company_phone: string | null
  nb_employees: number | null
}

export class EnrichmentPipeline {
  private api: B2BEnrichmentAPI

  constructor(apiKey: string) {
    this.api = new B2BEnrichmentAPI(apiKey)
  }

  /**
   * Step 1: Profile Enrichment
   * Matches n8n workflow "Merge" and "Code1" nodes
   */
  async enrichProfile(input: EnrichmentInput): Promise<any> {
    try {
      const profileData = await this.api.getProfileData(input.profile_url)

      return {
        profile_url: input.profile_url,
        name: profileData.full_name || input.name || "",
        company: profileData.company_name || input.company || "",
        job_title: profileData.job_title || input.job_title || "",
        headline: profileData.headline || "",
        industry: profileData.industry || "",
        location: profileData.profile_location || "",
        profile_image: profileData.profile_image_url || "",
        nb_employees: profileData.nb_employees || null,
        ...profileData,
      }
    } catch (error) {
      console.error("Profile enrichment failed:", error)
      throw error
    }
  }

  /**
   * Step 2: Activity Analysis
   * Matches n8n workflow "If" node checking for activity_summary
   */
  async analyzeActivities(profileUrl: string): Promise<any> {
    try {
      const activities = await this.api.getRecentActivities(profileUrl, { limit: 10 })

      if (!activities || activities.length === 0) {
        return { has_activities: false, activity_summary: null }
      }

      return {
        has_activities: true,
        activity_summary: activities.map((a: any) => ({
          type: a.activity_type,
          text: a.text,
          date: a.date,
        })),
        activity_count: activities.length,
        last_activity_date: activities[0]?.date || null,
      }
    } catch (error) {
      console.error("Activity analysis failed:", error)
      return { has_activities: false, activity_summary: null }
    }
  }

  /**
   * Step 3: AI Enrichment & Scoring
   * Matches n8n workflow "OpenAI" and "Code2" (JSON parsing) nodes
   */
  async aiEnrichment(profileData: any, activities: any): Promise<any> {
    try {
      const prompt = `Analyze this LinkedIn profile and activities to determine sales potential.

Profile:
- Name: ${profileData.name}
- Company: ${profileData.company}
- Title: ${profileData.job_title}
- Industry: ${profileData.industry}
- Location: ${profileData.location}

Recent Activities: ${activities.has_activities ? JSON.stringify(activities.activity_summary) : "No recent activity"}

Provide JSON output with:
{
  "score": number (0-100),
  "interest_level": "hot" | "warm" | "cold",
  "summary": "brief 2-3 sentence summary",
  "psychological_signal": "key psychological buying signals",
  "recommendation": "recommended approach strategy",
  "outreach_text": "personalized outreach message"
}

Be specific and actionable.`

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          response_format: { type: "json_object" },
        }),
      })

      const data = await response.json()
      const aiResult = JSON.parse(data.choices[0].message.content)

      return {
        score: aiResult.score || 50,
        interest_level: aiResult.interest_level || "unknown",
        summary: aiResult.summary || "",
        psychological_signal: aiResult.psychological_signal || "",
        recommendation: aiResult.recommendation || "",
        outreach_text: aiResult.outreach_text || "",
      }
    } catch (error) {
      console.error("AI enrichment failed:", error)
      return {
        score: 0,
        interest_level: "unknown",
        summary: "AI analysis unavailable",
        psychological_signal: "",
        recommendation: "",
        outreach_text: "",
      }
    }
  }

  /**
   * Step 4: Email Finding
   * Matches n8n workflow email finding node
   */
  async findEmail(profileData: any): Promise<string | null> {
    try {
      const emailData = await this.api.findEmail({
        first_name: profileData.name.split(" ")[0],
        last_name: profileData.name.split(" ").slice(1).join(" "),
        domain: profileData.company_url?.replace(/^https?:\/\/(www\.)?/, "").split("/")[0],
      })

      return emailData?.email || null
    } catch (error) {
      console.error("Email finding failed:", error)
      return null
    }
  }

  /**
   * Step 5: Phone Finding
   * Matches n8n workflow phone finding nodes
   */
  async findPhone(profileUrl: string): Promise<{ phone: string | null; source: string | null }> {
    try {
      const phoneData = await this.api.findPhone(profileUrl)

      return {
        phone: phoneData?.phone_number || null,
        source: phoneData?.source || null,
      }
    } catch (error) {
      console.error("Phone finding failed:", error)
      return { phone: null, source: null }
    }
  }

  /**
   * Complete Pipeline Execution
   * Matches the full n8n workflow from input to output
   */
  async enrich(input: EnrichmentInput): Promise<EnrichmentResult> {
    // Step 1: Profile enrichment
    const profileData = await this.enrichProfile(input)

    // Step 2: Activity analysis
    const activities = await this.analyzeActivities(input.profile_url)

    // Step 3: AI enrichment
    const aiData = await this.aiEnrichment(profileData, activities)

    // Step 4: Email finding
    const email = await this.findEmail(profileData)

    // Step 5: Phone finding
    const phoneData = await this.findPhone(input.profile_url)

    // Combine all results (matches n8n "Edit Fields" node)
    return {
      profile_url: input.profile_url,
      name: profileData.name,
      company: profileData.company,
      job_title: profileData.job_title,
      industry: profileData.industry,
      location: profileData.location,
      profile_image: profileData.profile_image,
      score: aiData.score,
      interest_level: aiData.interest_level,
      summary: aiData.summary,
      psychological_signal: aiData.psychological_signal,
      recommendation: aiData.recommendation,
      outreach_text: aiData.outreach_text,
      email,
      phone: phoneData.phone,
      phone_source: phoneData.source,
      company_phone: profileData.company_phone || null,
      nb_employees: profileData.nb_employees,
    }
  }
}
