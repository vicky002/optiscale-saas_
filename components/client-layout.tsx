"use client"

import type React from "react"
import { useState } from "react"
import { DashboardNav } from "@/components/dashboard-nav"
import { DashboardHeader } from "@/components/dashboard-header"
import type { User, Organization } from "@/lib/types"

interface ClientLayoutProps {
  user: User | null
  organization: Organization | null
  children: React.ReactNode
}

export function ClientLayout({ user, organization, children }: ClientLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      <aside
        className={`flex-shrink-0 transition-all duration-300 ${sidebarCollapsed ? "w-0" : "w-64"} overflow-hidden`}
      >
        <DashboardNav />
      </aside>
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader
          user={user}
          organization={organization}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
        />
        <main className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900">{children}</main>
      </div>
    </div>
  )
}
