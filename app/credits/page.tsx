import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { CreditCard, TrendingUp, ArrowUpRight, Plus } from "lucide-react"
import Link from "next/link"

export default async function CreditsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user?.id).single()

  const { data: organization } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", userData?.organization_id)
    .single()

  const { data: transactions } = await supabase
    .from("credit_transactions")
    .select("*")
    .eq("organization_id", userData?.organization_id)
    .order("created_at", { ascending: false })
    .limit(20)

  const creditsUsed = organization?.credits_monthly_limit - (organization?.credits_remaining || 0)
  const usagePercent = organization?.credits_monthly_limit
    ? (creditsUsed / organization.credits_monthly_limit) * 100
    : 0

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Credits</h1>
          <p className="text-muted-foreground">Manage your credit usage and billing</p>
        </div>
        <Link href="/pricing">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Buy Credits
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credits Remaining</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{organization?.credits_remaining || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              of {organization?.credits_monthly_limit || 0} monthly credits
            </p>
            <Progress value={usagePercent} className="mt-3" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold capitalize">{organization?.plan_tier || "Free"}</div>
            <Link href="/pricing">
              <Button variant="link" className="px-0 text-xs mt-1">
                Upgrade Plan <ArrowUpRight className="ml-1 h-3 w-3" />
              </Button>
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credits Used</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{creditsUsed}</div>
            <p className="text-xs text-muted-foreground mt-1">this billing period</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions && transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium capitalize">{transaction.transaction_type.replace("_", " ")}</p>
                    <p className="text-sm text-muted-foreground">{transaction.description || "No description"}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${transaction.amount < 0 ? "text-red-600" : "text-green-600"}`}>
                      {transaction.amount > 0 ? "+" : ""}
                      {transaction.amount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CreditCard className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No transactions yet</h3>
              <p className="text-sm text-muted-foreground">Your credit usage will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
