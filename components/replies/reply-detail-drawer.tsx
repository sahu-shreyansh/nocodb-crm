"use client"

import { useState } from "react"
import {
  ThumbsUp,
  ThumbsDown,
  Minus,
  Mail,
  Linkedin,
  MessageCircle,
  Send,
  CheckCircle,
  X,
  Loader2,
} from "lucide-react"
import {
  SheetDrawer,
  SheetDrawerContent,
  SheetDrawerHeader,
  SheetDrawerTitle,
  SheetDrawerDescription,
  SheetDrawerClose,
  SheetDrawerBody,
  SheetDrawerFooter,
} from "@/components/ui/sheet-drawer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  getReplyTypeColor,
  getChannelBadgeColor,
  formatRelativeTime,
} from "@/lib/utils/replies"
import { toast } from "sonner"
import type { Reply } from "@/app/api/replies/route"

interface ReplyDetailDrawerProps {
  reply: Reply | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onStatusUpdate?: () => void
}

export function ReplyDetailDrawer({
  reply,
  open,
  onOpenChange,
  onStatusUpdate,
}: ReplyDetailDrawerProps) {
  const [loading, setLoading] = useState(false)

  if (!reply) return null

  const getReplyTypeIcon = () => {
    switch (reply.reply_type) {
      case "Positive":
        return <ThumbsUp className="h-5 w-5" />
      case "Negative":
        return <ThumbsDown className="h-5 w-5" />
      case "Neutral":
      default:
        return <Minus className="h-5 w-5" />
    }
  }

  const getChannelIcon = () => {
    switch (reply.channel) {
      case "Email":
        return <Mail className="h-4 w-4" />
      case "LinkedIn":
        return <Linkedin className="h-4 w-4" />
      case "WhatsApp":
        return <MessageCircle className="h-4 w-4" />
      default:
        return <Mail className="h-4 w-4" />
    }
  }

  const handleSendFollowup = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/n8n/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_id: reply.lead_id,
          reply_id: reply.id,
          followup_type: "standard",
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Follow-up sent successfully")
        onStatusUpdate?.()
      } else {
        toast.error(result.error || "Failed to send follow-up")
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to send follow-up")
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsPositive = async () => {
    // This would update the reply_type in NocoDB
    // For now, just show a toast
    toast.success("Reply marked as positive")
    onStatusUpdate?.()
  }

  const handleCloseConversation = async () => {
    // This would update the followup_status to "Closed" in NocoDB
    toast.success("Conversation closed")
    onStatusUpdate?.()
  }

  return (
    <SheetDrawer open={open} onOpenChange={onOpenChange} side="right">
      <SheetDrawerContent>
        <SheetDrawerHeader>
          <SheetDrawerTitle>Reply Details</SheetDrawerTitle>
          <SheetDrawerDescription>
            View and manage reply from {reply.lead_name}
          </SheetDrawerDescription>
          <SheetDrawerClose onClose={() => onOpenChange(false)} />
        </SheetDrawerHeader>

        <SheetDrawerBody className="space-y-6">
          {/* Lead Details */}
          <Card>
            <CardHeader>
              <CardTitle>Lead Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Name
                </p>
                <p className="text-sm">{reply.lead_name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Email
                </p>
                <p className="text-sm">{reply.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Company
                </p>
                <p className="text-sm">{reply.company || "-"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Assigned SDR
                </p>
                <p className="text-sm">{reply.assigned_sdr || "Unassigned"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Reply Details */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Reply Information</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={getChannelBadgeColor(reply.channel)}
                  >
                    {getChannelIcon()}
                    <span className="ml-1">{reply.channel}</span>
                  </Badge>
                  <Badge
                    variant="outline"
                    className={getReplyTypeColor(reply.reply_type)}
                  >
                    {getReplyTypeIcon()}
                    <span className="ml-1">{reply.reply_type}</span>
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Received At
                </p>
                <p className="text-sm">
                  {new Date(reply.received_at).toLocaleString()} (
                  {formatRelativeTime(reply.received_at)})
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Follow-up Status
                </p>
                <Badge variant="outline">{reply.followup_status}</Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Full Reply Text
                </p>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">
                    {reply.reply_text || "No reply text available"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </SheetDrawerBody>

        <SheetDrawerFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button
            variant="outline"
            onClick={handleMarkAsPositive}
            disabled={loading}
          >
            <ThumbsUp className="h-4 w-4 mr-2" />
            Mark as Positive
          </Button>
          <Button
            onClick={handleSendFollowup}
            disabled={loading || reply.followup_status === "Closed"}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            Send Follow-up
          </Button>
          <Button
            variant="outline"
            onClick={handleCloseConversation}
            disabled={loading}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Close Conversation
          </Button>
        </SheetDrawerFooter>
      </SheetDrawerContent>
    </SheetDrawer>
  )
}

