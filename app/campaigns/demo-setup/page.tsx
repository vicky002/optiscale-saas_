"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

export default function DemoSetupPage() {
  const router = useRouter()

  useEffect(() => {
    const createDemo = async () => {
      try {
        const response = await fetch("/api/demo/initialize", {
          method: "POST",
        })

        const result = await response.json()

        if (response.ok) {
          // Redirect to campaigns page after successful creation
          router.push("/campaigns")
          router.refresh()
        } else {
          // If demo already exists or error, just go to campaigns
          router.push("/campaigns")
        }
      } catch (error) {
        console.error("Demo creation error:", error)
        router.push("/campaigns")
      }
    }

    createDemo()
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Setting up your demo campaign</h2>
          <p className="text-sm text-muted-foreground text-center">
            Creating sample leads with enriched data to help you explore OptiScale...
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
