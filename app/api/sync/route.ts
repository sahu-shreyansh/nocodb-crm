import { NextResponse } from "next/server"
import { fetchSheetData } from "@/lib/sheets"
import { getNocoDBClient, mapSheetDataToNocoDB } from "@/lib/nocodb"

export async function POST() {
  try {
    const sheetData = await fetchSheetData()

    if (sheetData.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No data to sync",
        count: 0,
      })
    }

    // Map sheet data to NocoDB format
    const mappedData = sheetData.map(mapSheetDataToNocoDB)

    // Get NocoDB client
    const nocodb = getNocoDBClient()

    // Bulk upsert records (create new or update existing based on email1)
    const result = await nocodb.bulkUpsert(mappedData, "email1")

    return NextResponse.json({
      success: true,
      message: `Synced ${sheetData.length} records`,
      count: sheetData.length,
      created: result.created,
      updated: result.updated,
    })
  } catch (error: any) {
    console.error("Sync error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to sync data",
      },
      { status: 500 }
    )
  }
}
