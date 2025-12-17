import { NextResponse } from "next/server"
import Stripe from "stripe"
import { createClient } from "@/lib/supabase/server"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

// Plan tier mapping
const PLAN_MAPPING: Record<string, { tier: string; credits: number }> = {
  // Replace with your actual Stripe price IDs
  price_starter: { tier: "starter", credits: 500 },
  price_pro: { tier: "pro", credits: 2000 },
  price_enterprise: { tier: "enterprise", credits: 10000 },
}

export async function POST(req: Request) {
  const body = await req.text()
  const signature = req.headers.get("stripe-signature")!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message)
    return NextResponse.json({ error: "Webhook signature verification failed" }, { status: 400 })
  }

  const supabase = await createClient()

  try {
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription
        const priceId = subscription.items.data[0]?.price.id
        const planInfo = PLAN_MAPPING[priceId] || { tier: "free", credits: 10 }

        await supabase
          .from("organizations")
          .update({
            stripe_subscription_id: subscription.id,
            plan_tier: planInfo.tier,
            credits_monthly_limit: planInfo.credits,
            credits_remaining: planInfo.credits,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_customer_id", subscription.customer as string)

        // Log credit transaction
        const { data: org } = await supabase
          .from("organizations")
          .select("id")
          .eq("stripe_customer_id", subscription.customer as string)
          .single()

        if (org) {
          await supabase.from("credit_transactions").insert({
            organization_id: org.id,
            amount: planInfo.credits,
            transaction_type: "subscription_renewal",
            description: `Monthly credits for ${planInfo.tier} plan`,
            metadata: { subscription_id: subscription.id },
          })
        }

        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription

        await supabase
          .from("organizations")
          .update({
            stripe_subscription_id: null,
            plan_tier: "free",
            credits_monthly_limit: 10,
            credits_remaining: 10,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_customer_id", subscription.customer as string)

        break
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice

        if (invoice.billing_reason === "subscription_cycle") {
          const priceId = invoice.lines.data[0]?.price?.id
          const planInfo = PLAN_MAPPING[priceId!] || { tier: "free", credits: 10 }

          // Reset monthly credits
          await supabase
            .from("organizations")
            .update({
              credits_remaining: planInfo.credits,
              updated_at: new Date().toISOString(),
            })
            .eq("stripe_customer_id", invoice.customer as string)

          const { data: org } = await supabase
            .from("organizations")
            .select("id")
            .eq("stripe_customer_id", invoice.customer as string)
            .single()

          if (org) {
            await supabase.from("credit_transactions").insert({
              organization_id: org.id,
              amount: planInfo.credits,
              transaction_type: "monthly_reset",
              description: `Monthly credit reset for ${planInfo.tier} plan`,
              metadata: { invoice_id: invoice.id },
            })
          }
        }

        break
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice

        // Optionally pause campaigns or send notification
        console.error("Payment failed for customer:", invoice.customer)

        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("Error processing webhook:", error.message)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
