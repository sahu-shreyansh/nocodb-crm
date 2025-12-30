"use client"

import { Eye, MessageSquare } from "lucide-react"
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
  formatRelativeTime,
  truncateText,
  getReplyTypeColor,
  getChannelBadgeColor,
} from "@/lib/utils/replies"
import type { Reply } from "@/app/api/replies/route"

interface RepliesTableProps {
  replies: Reply[]
  onViewReply: (reply: Reply) => void
  loading?: boolean
}

export function RepliesTable({
  replies,
  onViewReply,
  loading,
}: RepliesTableProps) {
  if (loading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Lead Name</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Reply Type</TableHead>
              <TableHead>Preview</TableHead>
              <TableHead>Received At</TableHead>
              <TableHead>Assigned SDR</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRow key={i}>
                <TableCell>
                  <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-5 w-16 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-5 w-20 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-4 w-48 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-4 w-16 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                </TableCell>
                <TableCell>
                  <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  if (replies.length === 0) {
    return (
      <div className="rounded-md border">
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <div className="text-center space-y-2">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold">No replies found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your filters to see more results
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-background z-10">
            <TableRow>
              <TableHead>Lead Name</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Reply Type</TableHead>
              <TableHead>Preview</TableHead>
              <TableHead>Received At</TableHead>
              <TableHead>Assigned SDR</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {replies.map((reply) => (
              <TableRow
                key={reply.id}
                className="hover:bg-muted/50 cursor-pointer transition-colors"
              >
                <TableCell className="font-medium">
                  {reply.lead_name || "Unknown"}
                </TableCell>
                <TableCell>{reply.company || "-"}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={getChannelBadgeColor(reply.channel)}
                  >
                    {reply.channel}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={getReplyTypeColor(reply.reply_type)}
                  >
                    {reply.reply_type}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-[300px]">
                  <span className="text-sm text-muted-foreground">
                    {truncateText(reply.reply_text, 60)}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatRelativeTime(reply.received_at)}
                </TableCell>
                <TableCell className="text-sm">
                  {reply.assigned_sdr || "Unassigned"}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewReply(reply)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}


