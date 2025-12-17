"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Sparkles, X } from "lucide-react"
import { useRouter } from "next/navigation"

export function DemoBanner() {
  const [isVisible, setIsVisible] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleCreateDemo = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/demo/initialize", {
        method: "POST",
      })

      const result = await response.json()

      if (response.ok && result.campaignId) {
        router.push(`/campaigns/${result.campaignId}`)
      }
    } catch (error) {
      console.error("Demo creation error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isVisible) return null

  return (
    <Card className="relative bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 mb-6">
      <button onClick={() => setIsVisible(false)} className="absolute top-4 right-4 text-white/80 hover:text-white">
        <X className="h-5 w-5" />
      </button>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <Sparkles className="h-8 w-8" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-2">Try OptiScale with Demo Data</h3>
          <p className="text-white/90 text-sm mb-4">
            Explore a pre-populated campaign with enriched leads, AI insights, and analytics. See exactly what OptiScale
            can do for your sales team.
          </p>
          <Button
            onClick={handleCreateDemo}
            disabled={isLoading}
            variant="secondary"
            className="bg-white text-blue-600 hover:bg-white/90"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {isLoading ? "Creating Demo..." : "Create Demo Campaign"}
          </Button>
        </div>
      </div>
    </Card>
  )
}
