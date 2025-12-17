import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3 } from "lucide-react"

export default async function AnalyticsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user?.id).single()

  const { data: leads } = await supabase
    .from("leads")
    .select("interest_level, quality_score, status")
    .eq("organization_id", userData?.organization_id)

  const interestLevelCounts = {
    hot: leads?.filter((l) => l.interest_level === "hot").length || 0,
    warm: leads?.filter((l) => l.interest_level === "warm").length || 0,
    cold: leads?.filter((l) => l.interest_level === "cold").length || 0,
    unknown: leads?.filter((l) => !l.interest_level || l.interest_level === "unknown").length || 0,
  }

  const avgQualityScore = leads?.length
    ? Math.round(leads.reduce((sum, l) => sum + (l.quality_score || 0), 0) / leads.length)
    : 0

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Insights into your lead enrichment performance</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Hot Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{interestLevelCounts.hot}</div>
            <p className="text-xs text-muted-foreground mt-1">High interest level</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Warm Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{interestLevelCounts.warm}</div>
            <p className="text-xs text-muted-foreground mt-1">Medium interest level</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Cold Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{interestLevelCounts.cold}</div>
            <p className="text-xs text-muted-foreground mt-1">Low interest level</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Avg Quality</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{avgQualityScore}/100</div>
            <p className="text-xs text-muted-foreground mt-1">Lead quality score</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Interest Level Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(interestLevelCounts).map(([level, count]) => (
              <div key={level} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">{level}</span>
                  <span className="text-sm text-muted-foreground">{count} leads</span>
                </div>
                <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full ${
                      level === "hot"
                        ? "bg-red-600"
                        : level === "warm"
                          ? "bg-orange-600"
                          : level === "cold"
                            ? "bg-blue-600"
                            : "bg-gray-400"
                    }`}
                    style={{
                      width: leads?.length ? `${(count / leads.length) * 100}%` : "0%",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BarChart3 className="mb-4 h-12 w-12 text-muted-foreground" />
          <h3 className="mb-2 text-lg font-semibold">More analytics coming soon</h3>
          <p className="text-sm text-muted-foreground text-center max-w-md">
            Advanced charts and insights will be available in the next update
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
