"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Check } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

const plans = [
  {
    name: "Free",
    price: "$0",
    credits: "10 credits",
    priceId: null,
    features: ["Basic profile enrichment", "CSV upload", "Email support", "10 leads per month"],
  },
  {
    name: "Starter",
    price: "$49",
    credits: "500 credits",
    popular: true,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER,
    features: [
      "Everything in Free",
      "AI personality analysis",
      "Google Sheets integration",
      "Email & phone finding",
      "Priority support",
      "500 leads per month",
    ],
  },
  {
    name: "Professional",
    price: "$149",
    credits: "2,000 credits",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO,
    features: [
      "Everything in Starter",
      "Bulk processing",
      "API access",
      "Custom AI prompts",
      "Dedicated support",
      "2,000 leads per month",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    credits: "Unlimited",
    priceId: null,
    features: [
      "Everything in Professional",
      "White-label solution",
      "Custom integrations",
      "SLA guarantee",
      "Dedicated account manager",
      "Unlimited leads",
    ],
  },
]

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null)

  const handleSubscribe = async (priceId: string | null, planName: string) => {
    if (!priceId) {
      if (planName === "Enterprise") {
        window.location.href = "mailto:sales@optiscale.com"
      }
      return
    }

    setLoading(planName)
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      })
      const data = await response.json()

      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error("Checkout error:", error)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 dark:from-slate-950 dark:via-blue-950 dark:to-slate-900">
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold">OptiScale</span>
          </Link>
          <Link href="/auth/login">
            <Button variant="ghost">Login</Button>
          </Link>
        </div>
      </header>

      <main className="container px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
            <p className="text-lg text-muted-foreground">Choose the plan that fits your lead enrichment needs</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => (
              <Card key={plan.name} className={plan.popular ? "border-blue-600 shadow-lg" : ""}>
                {plan.popular && (
                  <div className="bg-blue-600 text-white text-center py-2 text-sm font-medium rounded-t-lg">
                    Most Popular
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.credits}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.price !== "Custom" && <span className="text-muted-foreground">/month</span>}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => handleSubscribe(plan.priceId || null, plan.name)}
                    disabled={loading === plan.name}
                  >
                    {loading === plan.name
                      ? "Loading..."
                      : plan.name === "Enterprise"
                        ? "Contact Sales"
                        : plan.name === "Free"
                          ? "Get Started"
                          : "Subscribe Now"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
