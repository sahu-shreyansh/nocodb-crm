import { NextRequest, NextResponse } from "next/server"
import { getNocoDBClient } from "@/lib/nocodb"

export async function GET(request: NextRequest) {
  try {
    const nocodb = getNocoDBClient()

    // Fetch all replies
    const allReplies = await nocodb.fetchAllRecords({
      sort: "-received_at",
    })

    // Fetch all leads to calculate outreach sent
    const { fetchAllLeads } = await import("@/lib/leads")
    const allLeads = await fetchAllLeads()
    const outreachSent = allLeads.filter(
      (lead) => lead.status === "SENT" || lead.status === "FOLLOW_UP"
    ).length

    // Calculate metrics
    const totalReplies = allReplies.length
    const positiveReplies = allReplies.filter(
      (reply: any) =>
        (reply.reply_type || reply.replyType || "").toLowerCase() === "positive"
    ).length

    const responseRate =
      outreachSent > 0
        ? Number(((totalReplies / outreachSent) * 100).toFixed(1))
        : 0

    // Calculate average response time
    let totalHours = 0
    let responseCount = 0

    allReplies.forEach((reply: any) => {
      const receivedAt = reply.received_at || reply.receivedAt
      const timestamp = reply.timestamp || reply.created_at
      
      if (receivedAt && timestamp) {
        try {
          const receivedDate = new Date(receivedAt)
          const outreachDate = new Date(timestamp)
          const diffMs = receivedDate.getTime() - outreachDate.getTime()
          const diffHours = diffMs / (1000 * 60 * 60)
          
          if (diffHours >= 0 && diffHours < 720) { // Sanity check: less than 30 days
            totalHours += diffHours
            responseCount++
          }
        } catch (e) {
          // Invalid date, skip
        }
      }
    })

    const avgResponseTime =
      responseCount > 0
        ? Number((totalHours / responseCount).toFixed(1))
        : 0

    return NextResponse.json({
      success: true,
      data: {
        totalReplies,
        positiveReplies,
        responseRate,
        avgResponseTime,
      },
    })
  } catch (error: any) {
    console.error("Fetch replies metrics error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch replies metrics",
      },
      { status: 500 }
    )
  }
}

