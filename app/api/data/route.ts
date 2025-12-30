import { NextResponse } from "next/server"
import { getNocoDBClient } from "@/lib/nocodb"

export async function GET() {
  try {
    const nocodb = getNocoDBClient()

    // Fetch all records from NocoDB
    const records = await nocodb.getAllRecords({
      limit: 10000,
      sort: "-Id", // Sort by ID descending (newest first)
    })

    // Transform NocoDB records to match expected format
    const data = records.map((record) => ({
      id: record.Id || record.id,
      ...record,
    }))

    return NextResponse.json({
      success: true,
      data,
      count: data.length,
    })
  } catch (error: any) {
    console.error("Fetch error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch data",
      },
      { status: 500 }
    )
  }
}
