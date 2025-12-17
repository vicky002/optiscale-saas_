// TexAu API Client (B2B Enrichment endpoints)
const B2B_ENRICHMENT_BASE_URL = "https://app.b2b-enrichment.com/api/b2b-enrichment"

export class B2BEnrichmentClient {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${B2B_ENRICHMENT_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "X-TOKEN": this.apiKey,
        "Content-Type": "application/json",
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`)
    }

    return response.json()
  }

  // Profile fetching
  async getProfile(profileUrl: string) {
    return this.request("/v2/profiles", {
      method: "POST",
      body: JSON.stringify({
        profile_url: profileUrl,
        include_skills: true,
        include_recommendations: true,
      }),
    })
  }

  // Email finding
  async findEmail(firstName: string, lastName: string, domain: string) {
    return this.request("/email-management/findings", {
      method: "POST",
      body: JSON.stringify({
        leads: [{ first_name: firstName, last_name: lastName, domain }],
      }),
    })
  }

  // Phone finding
  async findPhone(linkedinUrl: string) {
    return this.request("/people/mobile-phone-finder", {
      method: "POST",
      body: JSON.stringify({
        linkedin: linkedinUrl,
        type: "mobile",
      }),
    })
  }

  // Activities
  async getActivities(entityUrn: string) {
    return this.request("/v2/activities", {
      method: "POST",
      body: JSON.stringify({
        entity_urn: entityUrn,
        activity_type: "all",
        limit: 50,
      }),
    })
  }

  // Personality analysis
  async analyzeProfile(profileUrl: string) {
    return this.request("/analysis", {
      method: "POST",
      body: JSON.stringify({
        profile_url: profileUrl,
      }),
    })
  }

  // Check email finding status
  async getEmailFindingStatus(findingId: string) {
    return this.request(`/email-management/findings/${findingId}`, {
      method: "GET",
    })
  }

  // Check credits
  async getCredits() {
    return this.request("/credits", {
      method: "GET",
    })
  }
}

export class B2BEnrichmentAPI {
  private client: B2BEnrichmentClient

  constructor(apiKey: string) {
    this.client = new B2BEnrichmentClient(apiKey)
  }

  async getProfileData(profileUrl: string) {
    const response = await this.client.getProfile(profileUrl)
    return response.data || {}
  }

  async getRecentActivities(profileUrl: string, options: { limit?: number } = {}) {
    // Extract entity URN from profile response first
    const profile = await this.client.getProfile(profileUrl)
    const entityUrn = profile.data?.entity_urn

    if (!entityUrn) {
      return []
    }

    const response = await this.client.getActivities(entityUrn)
    return response.data?.activities || []
  }

  async findEmail(params: { first_name: string; last_name: string; domain: string }) {
    const response = await this.client.findEmail(params.first_name, params.last_name, params.domain)
    return response.data
  }

  async findPhone(profileUrl: string) {
    const response = await this.client.findPhone(profileUrl)
    return response.data
  }

  async analyzePersonality(profileUrl: string) {
    const response = await this.client.analyzeProfile(profileUrl)
    return response.data
  }
}
