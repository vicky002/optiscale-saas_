import { NextResponse } from "next/server"
import Stripe from "stripe"
import { createClient } from "@/lib/supabase/server"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-12-18.acacia",
})

export async function POST(req: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: userData } = await supabase.from("users").select("organization_id").eq("id", user.id).single()

    const { data: organization } = await supabase
      .from("organizations")
      .select("stripe_customer_id")
      .eq("id", userData?.organization_id)
      .single()

    if (!organization?.stripe_customer_id) {
      return NextResponse.json({ error: "No active subscription" }, { status: 400 })
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: organization.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_URL}/settings`,
    })

    return NextResponse.json({ url: portalSession.url })
  } catch (error: any) {
    console.error("Portal error:", error.message)
    return NextResponse.json({ error: "Failed to create portal session" }, { status: 500 })
  }
}
