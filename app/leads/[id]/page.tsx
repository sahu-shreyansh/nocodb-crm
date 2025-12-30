"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Lead } from "@/components/leads-table"

function getStatusBadgeColor(status: string) {
  switch (status) {
    case "REPLIED":
      return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
    case "FOLLOW_UP":
      return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800"
    case "SENT":
    default:
      return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800"
  }
}

export default function LeadDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [lead, setLead] = useState<Lead | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const response = await fetch("/api/leads")
        const result = await response.json()

        if (result.success) {
          const foundLead = result.data.find(
            (l: Lead) => l.id === Number(params.id)
          )
          setLead(foundLead || null)
        }
      } catch (err) {
        console.error("Failed to fetch lead:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchLead()
  }, [params.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Lead not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{lead.name}</h1>
            <p className="text-muted-foreground">Lead Details</p>
          </div>
        </div>
        <Button onClick={() => router.push(`/leads/${lead.id}/edit`)}>
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Name</p>
              <p className="text-sm">{lead.name || "-"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Email</p>
              <p className="text-sm">{lead.email || "-"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Company</p>
              <p className="text-sm">{lead.company || "-"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Designation
              </p>
              <p className="text-sm">{lead.designation || "-"}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lead Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <div className="mt-2">
                <Badge className={getStatusBadgeColor(lead.status)}>
                  {lead.status}
                </Badge>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Reply Type
              </p>
              <p className="text-sm">{lead.replyType || "-"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Last Contacted
              </p>
              <p className="text-sm">
                {lead.lastContacted
                  ? (() => {
                      try {
                        const date = new Date(lead.lastContacted)
                        return date.toISOString().split("T")[0]
                      } catch {
                        return lead.lastContacted
                      }
                    })()
                  : "-"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

