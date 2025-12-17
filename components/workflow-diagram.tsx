"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Upload, GitMerge, Activity, Sparkles, Mail, Phone, FileCheck } from "lucide-react"

export function WorkflowDiagram() {
  const steps = [
    {
      icon: Upload,
      title: "1. Input (Google Sheets)",
      description: "LinkedIn URLs imported from CSV or manual entry",
      color: "text-blue-600",
      n8nNode: "Get ALL Basic Data / Get ALL Activity Data",
    },
    {
      icon: GitMerge,
      title: "2. Merge & Normalize",
      description: "Combine profile data, dedupe, normalize fields",
      color: "text-purple-600",
      n8nNode: "Merge + Code1 (normalization)",
    },
    {
      icon: Activity,
      title: "3. Activity Check",
      description: "IF activity_summary exists, proceed to AI analysis",
      color: "text-orange-600",
      n8nNode: "If (activity check)",
    },
    {
      icon: Sparkles,
      title: "4. OpenAI Analysis",
      description: "Score, interest level, signals, recommendations",
      color: "text-green-600",
      n8nNode: "OpenAI + Code2 (JSON parse)",
    },
    {
      icon: Mail,
      title: "5. Email Finding",
      description: "Tavily/Hunter email discovery",
      color: "text-pink-600",
      n8nNode: "Tavily Contact Search",
    },
    {
      icon: Phone,
      title: "6. Phone Finding",
      description: "TexAu phone number lookup",
      color: "text-cyan-600",
      n8nNode: "HTTP Request (phone)",
    },
    {
      icon: FileCheck,
      title: "7. Output to Sheet",
      description: "Write enriched data back to Google Sheets",
      color: "text-emerald-600",
      n8nNode: "Append row in sheet",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Campaign Workflow
          <span className="text-xs font-normal text-muted-foreground">(Matches n8n Automation)</span>
        </CardTitle>
        <CardDescription>Each lead goes through this 7-step enrichment pipeline</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <div className="grid grid-cols-1 lg:grid-cols-7 gap-3">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="flex flex-col gap-2 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors h-full">
                  <div className={`${step.color}`}>
                    <step.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-sm mb-1 leading-tight">{step.title}</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-2">{step.description}</p>
                    <div className="text-xs text-muted-foreground/70 bg-muted/50 px-2 py-1 rounded">
                      n8n: {step.n8nNode}
                    </div>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-1.5 transform -translate-y-1/2 z-10">
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-900">
          <p className="text-sm text-blue-900 dark:text-blue-300">
            <strong>Production Scale:</strong> This workflow processes leads in batches with retry logic, error
            handling, and credit tracking. Loop Over Items node handles batch processing.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
