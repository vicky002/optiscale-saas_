import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Health check endpoint for production monitoring
export async function GET() {
  try {
    // Check database connection
    const supabase = await createClient()
    const { error: dbError } = await supabase.from("organizations").select("id").limit(1)

    if (dbError) {
      return NextResponse.json(
        {
          status: "unhealthy",
          checks: {
            database: "error",
            error: dbError.message,
          },
        },
        { status: 503 },
      )
    }

    // Check required environment variables
    const requiredEnvs = ["NEXT_PUBLIC_SUPABASE_URL", "B2B_ENRICHMENT_API_KEY", "OPENAI_API_KEY"]

    const missingEnvs = requiredEnvs.filter((key) => !process.env[key])

    if (missingEnvs.length > 0) {
      return NextResponse.json(
        {
          status: "unhealthy",
          checks: {
            environment: "error",
            missing: missingEnvs,
          },
        },
        { status: 503 },
      )
    }

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      checks: {
        database: "ok",
        environment: "ok",
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "unhealthy",
        error: error.message,
      },
      { status: 503 },
    )
  }
}
