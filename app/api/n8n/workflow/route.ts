import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { webhookUrl, leadId, action, leadData } = body

    if (!webhookUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "Webhook URL is required",
        },
        { status: 400 }
      )
    }

    if (!leadId) {
      return NextResponse.json(
        {
          success: false,
          error: "Lead ID is required",
        },
        { status: 400 }
      )
    }

    // Send POST request to n8n webhook
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action,
        leadId,
        leadData,
        timestamp: new Date().toISOString(),
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`n8n webhook error: ${response.status} - ${errorText}`)
    }

    const result = await response.json().catch(() => ({})) // n8n might not return JSON

    return NextResponse.json({
      success: true,
      message: `Workflow ${action} triggered successfully`,
      data: result,
    })
  } catch (error: any) {
    console.error("n8n workflow error:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to trigger n8n workflow",
      },
      { status: 500 }
    )
  }
}

