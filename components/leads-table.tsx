"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  MoreHorizontal,
  Edit,
  Send,
  Reply,
  CheckCircle,
  Loader2,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

export interface Lead {
  id: number
  name: string
  company: string
  designation: string
  email: string
  status: "SENT" | "REPLIED" | "FOLLOW_UP"
  replyType?: string
  lastContacted?: string
  [key: string]: any
}

interface LeadsTableProps {
  leads: Lead[]
  onRefresh?: () => void
}

// Get n8n webhook URL from localStorage (configured in Settings) or environment variables
const getWebhookUrl = (action: string): string | null => {
  if (typeof window === "undefined") return null

  // Map action to storage key
  const storageKeyMap: Record<string, string> = {
    send_outreach: "n8n_webhook_outreach",
    send_followup: "n8n_webhook_followup",
    mark_replied: "n8n_webhook_mark_replied",
  }

  const storageKey = storageKeyMap[action]
  if (storageKey) {
    const storedUrl = localStorage.getItem(storageKey)
    if (storedUrl) return storedUrl
  }

  // Note: Environment variables with NEXT_PUBLIC_ prefix are available at build time
  // but may not be accessible in client components at runtime
  // It's better to configure via Settings page or use a server API route

  return null
}

type SortField = "name" | "company" | "email" | "status" | "lastContacted" | null
type SortDirection = "asc" | "desc" | null

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "REPLIED":
      return "default"
    case "FOLLOW_UP":
      return "secondary"
    case "SENT":
    default:
      return "outline"
  }
}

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

export function LeadsTable({ leads, onRefresh }: LeadsTableProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>(null)
  const [loadingActions, setLoadingActions] = useState<Record<number, string>>({})

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc")
      } else if (sortDirection === "desc") {
        setSortField(null)
        setSortDirection(null)
      } else {
        setSortDirection("asc")
      }
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const filteredAndSortedLeads = useMemo(() => {
    let filtered = leads.filter((lead) => {
      const query = searchQuery.toLowerCase()
      return (
        lead.name?.toLowerCase().includes(query) ||
        lead.company?.toLowerCase().includes(query) ||
        lead.email?.toLowerCase().includes(query) ||
        lead.designation?.toLowerCase().includes(query) ||
        lead.status?.toLowerCase().includes(query)
      )
    })

    if (sortField && sortDirection) {
      filtered = [...filtered].sort((a, b) => {
        let aValue = a[sortField]
        let bValue = b[sortField]

        // Handle null/undefined values
        if (aValue == null) aValue = ""
        if (bValue == null) bValue = ""

        // Convert to string for comparison
        aValue = String(aValue).toLowerCase()
        bValue = String(bValue).toLowerCase()

        if (sortDirection === "asc") {
          return aValue > bValue ? 1 : aValue < bValue ? -1 : 0
        } else {
          return aValue < bValue ? 1 : aValue > bValue ? -1 : 0
        }
      })
    }

    return filtered
  }, [leads, searchQuery, sortField, sortDirection])

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />
    }
    if (sortDirection === "asc") {
      return <ArrowUp className="ml-2 h-4 w-4" />
    }
    return <ArrowDown className="ml-2 h-4 w-4" />
  }

  const handleRowClick = (leadId: number) => {
    router.push(`/leads/${leadId}`)
  }

  const handleView = (e: React.MouseEvent, leadId: number) => {
    e.stopPropagation()
    router.push(`/leads/${leadId}`)
  }

  const handleEdit = (e: React.MouseEvent, leadId: number) => {
    e.stopPropagation()
    router.push(`/leads/${leadId}/edit`)
  }

  const handleN8nWorkflow = async (
    e: React.MouseEvent,
    lead: Lead,
    action: "send_outreach" | "send_followup" | "mark_replied"
  ) => {
    e.stopPropagation()

    // Try to get webhook URL from environment variables
    const webhookUrl = getWebhookUrl(action) || getWebhookUrlFallback(action)
    
    if (!webhookUrl) {
      toast.error(
        `${action.replace("_", " ")} webhook URL not configured. Please configure it in Settings.`
      )
      return
    }

    setLoadingActions((prev) => ({ ...prev, [lead.id]: action }))

    try {
      const response = await fetch("/api/n8n/workflow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          webhookUrl,
          leadId: lead.id,
          action,
          leadData: lead,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success(`Workflow triggered: ${action.replace("_", " ")}`)
        // Refresh leads if callback provided
        if (onRefresh) {
          onRefresh()
        }
      } else {
        toast.error(result.error || "Failed to trigger workflow")
      }
    } catch (error: any) {
      console.error("Error triggering workflow:", error)
      toast.error(error.message || "Failed to trigger workflow")
    } finally {
      setLoadingActions((prev) => {
        const newState = { ...prev }
        delete newState[lead.id]
        return newState
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Input
          placeholder="Search leads..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
        <div className="text-sm text-muted-foreground">
          Showing {filteredAndSortedLeads.length} of {leads.length} leads
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 -ml-3"
                  onClick={() => handleSort("name")}
                >
                  Name
                  {getSortIcon("name")}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 -ml-3"
                  onClick={() => handleSort("company")}
                >
                  Company
                  {getSortIcon("company")}
                </Button>
              </TableHead>
              <TableHead>Designation</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 -ml-3"
                  onClick={() => handleSort("email")}
                >
                  Email
                  {getSortIcon("email")}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 -ml-3"
                  onClick={() => handleSort("status")}
                >
                  Status
                  {getSortIcon("status")}
                </Button>
              </TableHead>
              <TableHead>Reply Type</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 -ml-3"
                  onClick={() => handleSort("lastContacted")}
                >
                  Last Contacted
                  {getSortIcon("lastContacted")}
                </Button>
              </TableHead>
              <TableHead className="w-[70px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  No leads found.
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedLeads.map((lead) => (
                <TableRow
                  key={lead.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleRowClick(lead.id)}
                >
                  <TableCell className="font-medium">{lead.name || "-"}</TableCell>
                  <TableCell>{lead.company || "-"}</TableCell>
                  <TableCell>{lead.designation || "-"}</TableCell>
                  <TableCell>{lead.email || "-"}</TableCell>
                  <TableCell>
                    <Badge
                      variant={getStatusBadgeVariant(lead.status)}
                      className={getStatusBadgeColor(lead.status)}
                    >
                      {lead.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{lead.replyType || "-"}</TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 w-8 hover:bg-accent hover:text-accent-foreground">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => handleView(e, lead.id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => handleEdit(e, lead.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={(e) =>
                            handleN8nWorkflow(e, lead, "send_outreach")
                          }
                          disabled={loadingActions[lead.id] === "send_outreach"}
                        >
                          {loadingActions[lead.id] === "send_outreach" ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="mr-2 h-4 w-4" />
                          )}
                          Send Outreach
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) =>
                            handleN8nWorkflow(e, lead, "send_followup")
                          }
                          disabled={loadingActions[lead.id] === "send_followup"}
                        >
                          {loadingActions[lead.id] === "send_followup" ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Reply className="mr-2 h-4 w-4" />
                          )}
                          Send Follow-up
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={(e) =>
                            handleN8nWorkflow(e, lead, "mark_replied")
                          }
                          disabled={loadingActions[lead.id] === "mark_replied"}
                        >
                          {loadingActions[lead.id] === "mark_replied" ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="mr-2 h-4 w-4" />
                          )}
                          Mark as Replied
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

