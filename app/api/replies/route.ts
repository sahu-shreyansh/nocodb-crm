import { NextRequest, NextResponse } from "next/server"
import { getNocoDBClient } from "@/lib/nocodb"

export interface Reply {
  id: number
  lead_id: number
  lead_name: string
  email: string
  company: string
  reply_type: "Positive" | "Neutral" | "Negative"
  reply_text: string
  channel: "Email" | "LinkedIn" | "WhatsApp"
  received_at: string
  assigned_sdr?: string
  followup_status: "Pending" | "Replied" | "Closed"
  [key: string]: any
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const replyType = searchParams.get("reply_type")
    const channel = searchParams.get("channel")
    const dateRange = searchParams.get("date_range") || "30"
    const search = searchParams.get("search") || ""
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "100")

    const nocodb = getNocoDBClient()

    // Calculate date filter
    const dateFilterDate = new Date()
    dateFilterDate.setDate(dateFilterDate.getDate() - parseInt(dateRange))

    // Build where conditions
    const whereConditions: string[] = []
    
    if (replyType && replyType !== "All") {
      whereConditions.push(`(reply_type,eq,${replyType})`)
    }
    
    if (channel && channel !== "All") {
      whereConditions.push(`(channel,eq,${channel})`)
    }

    // Date filter - assuming received_at is a date field
    whereConditions.push(`(received_at,gte,${dateFilterDate.toISOString()})`)

    const where = whereConditions.length > 0 ? whereConditions.join("~and") : undefined

    // Fetch all replies (with pagination handled by fetchAllRecords)
    const allReplies = await nocodb.fetchAllRecords({
      where,
      sort: "-received_at",
    })

    // Filter by search term if provided
    let filteredReplies = allReplies
    if (search) {
      const searchLower = search.toLowerCase()
      filteredReplies = allReplies.filter((reply: any) => {
        const leadName = (reply.lead_name || reply.leadName || "").toLowerCase()
        const email = (reply.email || "").toLowerCase()
        const company = (reply.company || "").toLowerCase()
        return (
          leadName.includes(searchLower) ||
          email.includes(searchLower) ||
          company.includes(searchLower)
        )
      })
    }

    // Apply pagination
    const offset = (page - 1) * limit
    const paginatedReplies = filteredReplies.slice(offset, offset + limit)

    // Map to Reply structure
    const replies: Reply[] = paginatedReplies.map((record: any) => ({
      id: record.Id || record.id || 0,
      lead_id: record.lead_id || record.leadId || 0,
      lead_name: record.lead_name || record.leadName || "",
      email: record.email || "",
      company: record.company || "",
      reply_type: (record.reply_type || record.replyType || "Neutral") as Reply["reply_type"],
      reply_text: record.reply_text || record.replyText || "",
      channel: (record.channel || "Email") as Reply["channel"],
      received_at: record.received_at || record.receivedAt || record.created_at || new Date().toISOString(),
      assigned_sdr: record.assigned_sdr || record.assignedSdr || "",
      followup_status: (record.followup_status || record.followupStatus || "Pending") as Reply["followup_status"],
      ...record,
    }))

    return NextResponse.json({
      success: true,
      data: replies,
      count: replies.length,
      total: filteredReplies.length,
      page,
      totalPages: Math.ceil(filteredReplies.length / limit),
    })
  } catch (error: any) {
    console.error("Fetch replies error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch replies",
      },
      { status: 500 }
    )
  }
}

