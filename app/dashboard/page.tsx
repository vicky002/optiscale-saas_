import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, TrendingUp, Users, Zap, DollarSign } from "lucide-react"
import Link from "next/link"
import { DemoBanner } from "@/components/demo-banner"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user?.id).single()

  const organizationId = userData?.organization_id

  // Fetch dashboard metrics
  const { data: campaigns } = await supabase.from("campaigns").select("*").eq("organization_id", organizationId)

  const { data: leads } = await supabase.from("leads").select("*").eq("organization_id", organizationId)

  const { data: recentCampaigns } = await supabase
    .from("campaigns")
    .select("*")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .limit(5)

  const totalLeads = leads?.length || 0
  const enrichedLeads = leads?.filter((l) => l.status === "completed" || l.status === "enriched").length || 0
  const activeCampaigns = campaigns?.filter((c) => c.status === "active" || c.status === "processing").length || 0
  const avgQualityScore = leads?.length
    ? Math.round(leads.reduce((sum, l) => sum + (l.quality_score || 0), 0) / leads.length)
    : 0

  const hasCampaigns = campaigns && campaigns.length > 0

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Monitor your lead enrichment performance</p>
        </div>
        <Link href="/campaigns/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Campaign
          </Button>
        </Link>
      </div>

      {!hasCampaigns && <DemoBanner />}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLeads}</div>
            <p className="text-xs text-muted-foreground">{enrichedLeads} enriched</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCampaigns}</div>
            <p className="text-xs text-muted-foreground">{campaigns?.length || 0} total campaigns</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Quality Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgQualityScore}/100</div>
            <p className="text-xs text-muted-foreground">Lead quality rating</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalLeads > 0 ? Math.round((enrichedLeads / totalLeads) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Enrichment success</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Campaigns</CardTitle>
        </CardHeader>
        <CardContent>
          {recentCampaigns && recentCampaigns.length > 0 ? (
            <div className="space-y-4">
              {recentCampaigns.map((campaign) => (
                <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
                  <div className="flex items-center justify-between rounded-lg border p-4 hover:bg-accent transition-colors">
                    <div>
                      <p className="font-medium">{campaign.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {campaign.total_leads} leads · {campaign.status}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {campaign.processed_leads}/{campaign.total_leads}
                      </p>
                      <p className="text-xs text-muted-foreground">processed</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Zap className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No campaigns yet</h3>
              <p className="mb-4 text-sm text-muted-foreground">Create your first campaign to start enriching leads</p>
              <Link href="/campaigns/new">
                <Button>Create Campaign</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
