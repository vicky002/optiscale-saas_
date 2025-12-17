import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Upload, Users, CheckCircle2, XCircle, Loader2, UserPlus } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CampaignActions } from "@/components/campaign-actions"
import { WorkflowDiagram } from "@/components/workflow-diagram"

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user?.id).single()

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", id)
    .eq("organization_id", userData?.organization_id)
    .single()

  if (!campaign) {
    notFound()
  }

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .eq("campaign_id", id)
    .order("created_at", { ascending: false })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "processing":
      case "active":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "failed":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case "paused":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/campaigns">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{campaign.name}</h1>
            <p className="text-muted-foreground">{campaign.description || "No description"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={getStatusColor(campaign.status)}>{campaign.status}</Badge>
          <CampaignActions campaignId={id} campaignName={campaign.name} />
        </div>
      </div>

      <WorkflowDiagram />

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.total_leads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.processed_leads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.failed_leads}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Loader2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaign.total_leads - campaign.processed_leads - campaign.failed_leads}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Leads</CardTitle>
            <div className="flex gap-2">
              <Link href={`/campaigns/${id}/add-lead`}>
                <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                  <UserPlus className="h-4 w-4" />
                  Add Manually
                </Button>
              </Link>
              <Link href={`/campaigns/${id}/upload`}>
                <Button size="sm" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Upload CSV
                </Button>
              </Link>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {leads && leads.length > 0 ? (
            <div className="space-y-2">
              {leads.slice(0, 10).map((lead) => (
                <div key={lead.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-semibold">
                      {lead.full_name?.[0] || lead.first_name?.[0] || "?"}
                    </div>
                    <div>
                      <p className="font-medium">{lead.full_name || "Unknown"}</p>
                      <p className="text-sm text-muted-foreground">{lead.job_title || "No title"}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{lead.status}</Badge>
                </div>
              ))}
              {leads.length > 10 && (
                <Link href={`/leads?campaign=${id}`}>
                  <Button variant="outline" className="w-full bg-transparent">
                    View All {leads.length} Leads
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Upload className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No leads yet</h3>
              <p className="mb-4 text-sm text-muted-foreground">Upload a CSV or add leads manually to get started</p>
              <div className="flex gap-2">
                <Link href={`/campaigns/${id}/add-lead`}>
                  <Button variant="outline">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add Manually
                  </Button>
                </Link>
                <Link href={`/campaigns/${id}/upload`}>
                  <Button>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload CSV
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
