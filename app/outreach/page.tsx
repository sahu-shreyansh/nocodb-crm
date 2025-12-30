"use client"

import { useEffect, useState } from "react"
import { RefreshCw, Send, CheckCircle, Clock, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { fetchAllLeads, type Lead } from "@/lib/leads"

interface Campaign {
  id: string
  name: string
  status: "active" | "completed" | "paused"
  leadsCount: number
  sentCount: number
  repliedCount: number
  createdAt: string
}

export default function OutreachPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLeads = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch("/api/leads")
      const result = await response.json()

      if (result.success) {
        setLeads(result.data)
      } else {
        setError(result.error || "Failed to fetch leads")
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch leads")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeads()
  }, [])

  // Generate campaign data from leads (grouped by status)
  const campaigns: Campaign[] = [
    {
      id: "all-outreach",
      name: "All Outreach Campaigns",
      status: "active",
      leadsCount: leads.filter((l) => l.status === "SENT" || l.status === "FOLLOW_UP").length,
      sentCount: leads.filter((l) => l.status === "SENT").length,
      repliedCount: leads.filter((l) => l.status === "REPLIED").length,
      createdAt: new Date().toISOString(),
    },
    {
      id: "active-sent",
      name: "Active Outreach (SENT)",
      status: "active",
      leadsCount: leads.filter((l) => l.status === "SENT").length,
      sentCount: leads.filter((l) => l.status === "SENT").length,
      repliedCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: "follow-up",
      name: "Follow-up Campaign",
      status: "active",
      leadsCount: leads.filter((l) => l.status === "FOLLOW_UP").length,
      sentCount: 0,
      repliedCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: "completed",
      name: "Completed (Replied)",
      status: "completed",
      leadsCount: leads.filter((l) => l.status === "REPLIED").length,
      sentCount: 0,
      repliedCount: leads.filter((l) => l.status === "REPLIED").length,
      createdAt: new Date().toISOString(),
    },
  ].filter((c) => c.leadsCount > 0)

  const getStatusBadge = (status: Campaign["status"]) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800">
            Active
          </Badge>
        )
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
            Completed
          </Badge>
        )
      case "paused":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800">
            Paused
          </Badge>
        )
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Loading outreach campaigns...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Outreach</h1>
          <p className="text-muted-foreground">
            Manage and track your outreach campaigns
          </p>
        </div>
        <Button onClick={fetchLeads} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {campaigns.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="pt-6">
              <div className="text-center py-8 text-muted-foreground">
                <Send className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No outreach campaigns found</p>
                <p className="text-sm mt-2">
                  Campaigns will appear here when you start sending outreach emails
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          campaigns.map((campaign) => (
            <Card key={campaign.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{campaign.name}</CardTitle>
                  {getStatusBadge(campaign.status)}
                </div>
                <CardDescription>
                  Created {new Date(campaign.createdAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Leads</span>
                    <span className="text-sm font-medium">{campaign.leadsCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Send className="h-3 w-3" />
                      Sent
                    </span>
                    <span className="text-sm font-medium">{campaign.sentCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Replied
                    </span>
                    <span className="text-sm font-medium">{campaign.repliedCount}</span>
                  </div>
                  {campaign.sentCount > 0 && (
                    <div className="pt-2 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          Reply Rate
                        </span>
                        <span className="text-sm font-medium">
                          {((campaign.repliedCount / campaign.sentCount) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

