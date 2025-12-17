"use client"

import { Label } from "@/components/ui/label"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CreditCard, ExternalLink } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface BillingSectionProps {
  organization: any
}

export function BillingSection({ organization }: BillingSectionProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleManageSubscription = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/billing/portal", {
        method: "POST",
      })
      const data = await response.json()

      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error("Failed to open billing portal:", error)
    } finally {
      setLoading(false)
    }
  }

  const hasSubscription = organization?.stripe_subscription_id

  return (
    <Card>
      <CardHeader>
        <CardTitle>Billing & Subscription</CardTitle>
        <CardDescription>Manage your billing and payment methods</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Current Plan</Label>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <p className="text-2xl font-bold capitalize">{organization?.plan_tier || "free"}</p>
              <p className="text-sm text-muted-foreground">
                {organization?.credits_remaining || 0} of {organization?.credits_monthly_limit || 0} credits remaining
              </p>
            </div>
            <CreditCard className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>

        <div className="flex gap-3">
          {hasSubscription ? (
            <Button onClick={handleManageSubscription} disabled={loading} className="gap-2">
              <ExternalLink className="h-4 w-4" />
              Manage Subscription
            </Button>
          ) : (
            <Button onClick={() => router.push("/pricing")} className="gap-2">
              <CreditCard className="h-4 w-4" />
              Upgrade Plan
            </Button>
          )}
        </div>

        {hasSubscription && (
          <div className="rounded-lg border p-4 bg-muted/50">
            <p className="text-sm font-medium mb-2">Subscription Details</p>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>• Manage payment methods</p>
              <p>• View invoices and billing history</p>
              <p>• Update or cancel subscription</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
