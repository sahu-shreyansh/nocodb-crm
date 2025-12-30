import { NextResponse } from "next/server"
import { fetchAllLeads, type Lead } from "@/lib/leads"

interface DashboardData {
  metrics: {
    totalLeads: number
    outreachSent: number
    replies: number
    positiveRepliesPercent: number
  }
  dateWiseData: Array<{
    date: string
    outreach: number
    replies: number
  }>
  statusDistribution: Array<{
    status: string
    count: number
    percentage: number
  }>
  timelineData: Array<{
    leadId: number
    leadName: string
    outreachDate: string
    replyDate: string | null
    daysToReply: number | null
  }>
}

export async function GET() {
  try {
    const leads = await fetchAllLeads()

    // Calculate metrics
    const totalLeads = leads.length
    const outreachSent = leads.filter((lead) => lead.status === "SENT").length
    const replies = leads.filter((lead) => lead.status === "REPLIED").length
    const positiveReplies = leads.filter(
      (lead) => lead.status === "REPLIED" && lead.replyType?.toLowerCase().includes("positive")
    ).length
    const positiveRepliesPercent =
      replies > 0 ? Number(((positiveReplies / replies) * 100).toFixed(1)) : 0

    // Prepare date-wise data (last 30 days)
    const dateWiseMap = new Map<string, { outreach: number; replies: number }>()
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    leads.forEach((lead) => {
      // Parse lastContacted or use a default date
      let contactDate: Date | null = null
      if (lead.lastContacted) {
        contactDate = new Date(lead.lastContacted)
      } else if (lead.timestamp) {
        contactDate = new Date(lead.timestamp)
      }

      if (!contactDate || contactDate < thirtyDaysAgo) return

      const dateKey = contactDate.toISOString().split("T")[0]

      if (!dateWiseMap.has(dateKey)) {
        dateWiseMap.set(dateKey, { outreach: 0, replies: 0 })
      }

      const data = dateWiseMap.get(dateKey)!
      if (lead.status === "SENT" || lead.status === "FOLLOW_UP") {
        data.outreach++
      }
      if (lead.status === "REPLIED") {
        data.replies++
      }
    })

    // Fill in missing dates and sort
    const dateWiseData: Array<{ date: string; outreach: number; replies: number }> = []
    for (let i = 0; i < 30; i++) {
      const date = new Date()
      date.setDate(date.getDate() - (29 - i))
      const dateKey = date.toISOString().split("T")[0]
      const data = dateWiseMap.get(dateKey) || { outreach: 0, replies: 0 }
      dateWiseData.push({
        date: dateKey,
        outreach: data.outreach,
        replies: data.replies,
      })
    }

    // Status distribution
    const statusCounts = {
      SENT: leads.filter((l) => l.status === "SENT").length,
      REPLIED: leads.filter((l) => l.status === "REPLIED").length,
      FOLLOW_UP: leads.filter((l) => l.status === "FOLLOW_UP").length,
    }

    const statusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      percentage: totalLeads > 0 ? Number(((count / totalLeads) * 100).toFixed(1)) : 0,
    }))

    // Timeline data (outreach to reply)
    const timelineData = leads
      .filter((lead) => lead.status === "REPLIED" && lead.lastContacted)
      .slice(0, 50) // Limit to 50 for performance
      .map((lead) => {
        let outreachDate: Date | null = null
        let replyDate: Date | null = null

        if (lead.timestamp) {
          outreachDate = new Date(lead.timestamp)
        }
        if (lead.lastContacted) {
          replyDate = new Date(lead.lastContacted)
        }

        let daysToReply: number | null = null
        if (outreachDate && replyDate) {
          daysToReply = Math.round(
            (replyDate.getTime() - outreachDate.getTime()) / (1000 * 60 * 60 * 24)
          )
        }

        return {
          leadId: lead.id,
          leadName: lead.name || "Unknown",
          outreachDate: outreachDate?.toISOString().split("T")[0] || "",
          replyDate: replyDate?.toISOString().split("T")[0] || null,
          daysToReply,
        }
      })

    const dashboardData: DashboardData = {
      metrics: {
        totalLeads,
        outreachSent,
        replies,
        positiveRepliesPercent,
      },
      dateWiseData,
      statusDistribution,
      timelineData,
    }

    return NextResponse.json({
      success: true,
      data: dashboardData,
    })
  } catch (error: any) {
    console.error("Dashboard API error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch dashboard data",
      },
      { status: 500 }
    )
  }
}

