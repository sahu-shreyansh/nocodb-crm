import { NextResponse } from "next/server"
import { fetchAllLeads, type Lead } from "@/lib/leads"

export type { Lead }

export async function GET() {
  try {
    // Fetch ALL leads using pagination
    const leads = await fetchAllLeads()

    return NextResponse.json({
      success: true,
      data: leads,
      count: leads.length,
    })
  } catch (error: any) {
    console.error("Fetch leads error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch leads",
      },
      { status: 500 }
    )
  }
}
