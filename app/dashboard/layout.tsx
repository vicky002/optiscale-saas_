import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ClientLayout } from "@/components/client-layout"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: userData } = await supabase.from("users").select("*").eq("id", user.id).single()

  const { data: organization } = userData?.organization_id
    ? await supabase.from("organizations").select("*").eq("id", userData.organization_id).single()
    : { data: null }

  return (
    <ClientLayout user={userData} organization={organization}>
      {children}
    </ClientLayout>
  )
}
