import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { lead_id, reply_id, followup_type } = body

    if (!lead_id) {
      return NextResponse.json(
        {
          success: false,
          error: "lead_id is required",
        },
        { status: 400 }
      )
    }

    // Get webhook URL from environment or localStorage (handled client-side)
    // This is a mock implementation - in production, this would call the actual n8n webhook
    const webhookUrl =
      process.env.NEXT_PUBLIC_N8N_WEBHOOK_FOLLOWUP ||
      "https://your-n8n-instance.com/webhook/followup"

    // Mock API call - in production, this would make an actual POST request
    // const response = await fetch(webhookUrl, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({
    //     lead_id,
    //     reply_id,
    //     followup_type: followup_type || "standard",
    //     timestamp: new Date().toISOString(),
    //   }),
    // })

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    return NextResponse.json({
      success: true,
      message: "Follow-up sent successfully",
      data: {
        lead_id,
        reply_id,
        followup_type,
        sent_at: new Date().toISOString(),
      },
    })
  } catch (error: any) {
    console.error("n8n followup error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to send follow-up",
      },
      { status: 500 }
    )
  }
}

