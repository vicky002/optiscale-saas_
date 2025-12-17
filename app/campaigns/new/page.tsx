"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ArrowLeft, Upload, Sheet, PenTool } from "lucide-react"
import Link from "next/link"

export default function NewCampaignPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [sourceType, setSourceType] = useState<"csv_upload" | "google_sheets" | "manual">("csv_upload")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          source_type: sourceType,
        }),
      })

      if (!response.ok) throw new Error("Failed to create campaign")

      const { data } = await response.json()
      router.push(`/campaigns/${data.id}`)
    } catch (error) {
      console.error("Error creating campaign:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/campaigns">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Create Campaign</h1>
          <p className="text-muted-foreground">Set up a new lead enrichment campaign</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Campaign Details</CardTitle>
          <CardDescription>Give your campaign a name and description</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Campaign Name</Label>
            <Input
              id="name"
              placeholder="Q1 2025 Outbound Campaign"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Describe the purpose of this campaign..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Source</CardTitle>
          <CardDescription>Choose how you want to add leads to this campaign</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={sourceType} onValueChange={(v) => setSourceType(v as any)}>
            <div className="flex items-center space-x-2 rounded-lg border p-4">
              <RadioGroupItem value="csv_upload" id="csv_upload" />
              <Label htmlFor="csv_upload" className="flex flex-1 cursor-pointer items-center gap-3">
                <Upload className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">CSV Upload</p>
                  <p className="text-sm text-muted-foreground">Upload a CSV file with LinkedIn URLs</p>
                </div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 rounded-lg border p-4">
              <RadioGroupItem value="google_sheets" id="google_sheets" />
              <Label htmlFor="google_sheets" className="flex flex-1 cursor-pointer items-center gap-3">
                <Sheet className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Google Sheets</p>
                  <p className="text-sm text-muted-foreground">Connect a Google Sheet for continuous sync</p>
                </div>
              </Label>
            </div>
            <div className="flex items-center space-x-2 rounded-lg border p-4">
              <RadioGroupItem value="manual" id="manual" />
              <Label htmlFor="manual" className="flex flex-1 cursor-pointer items-center gap-3">
                <PenTool className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Manual Entry</p>
                  <p className="text-sm text-muted-foreground">Add leads one by one manually</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Link href="/campaigns">
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button onClick={handleSubmit} disabled={!name || isLoading}>
          {isLoading ? "Creating..." : "Create Campaign"}
        </Button>
      </div>
    </div>
  )
}
