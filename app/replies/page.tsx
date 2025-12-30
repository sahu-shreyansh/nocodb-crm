"use client"

import { useEffect, useState, useCallback } from "react"
import { RefreshCw, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ReplyMetrics } from "@/components/replies/reply-metrics"
import { ReplyFilters } from "@/components/replies/reply-filters"
import { RepliesTable } from "@/components/replies/replies-table"
import { ReplyDetailDrawer } from "@/components/replies/reply-detail-drawer"
import type { Reply } from "@/app/api/replies/route"
import { motion, AnimatePresence } from "framer-motion"

export default function RepliesPage() {
  const [replies, setReplies] = useState<Reply[]>([])
  const [metrics, setMetrics] = useState({
    totalReplies: 0,
    positiveReplies: 0,
    responseRate: 0,
    avgResponseTime: 0,
  })
  const [loading, setLoading] = useState(true)
  const [metricsLoading, setMetricsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedReply, setSelectedReply] = useState<Reply | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Filters
  const [replyType, setReplyType] = useState("All")
  const [channel, setChannel] = useState("All")
  const [dateRange, setDateRange] = useState("30")
  const [assignedSdr, setAssignedSdr] = useState("All")
  const [search, setSearch] = useState("")

  // SDR options (would normally come from API)
  const [sdrOptions] = useState<string[]>([
    "John Doe",
    "Jane Smith",
    "Mike Johnson",
  ])

  const fetchMetrics = useCallback(async () => {
    try {
      setMetricsLoading(true)
      const response = await fetch("/api/replies/metrics")
      const result = await response.json()

      if (result.success) {
        setMetrics(result.data)
      }
    } catch (err) {
      console.error("Failed to fetch metrics:", err)
    } finally {
      setMetricsLoading(false)
    }
  }, [])

  const fetchReplies = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        reply_type: replyType,
        channel: channel,
        date_range: dateRange,
        assigned_sdr: assignedSdr !== "All" ? assignedSdr : "",
        search: search,
        page: "1",
        limit: "100",
      })

      const response = await fetch(`/api/replies?${params.toString()}`)
      const result = await response.json()

      if (result.success) {
        setReplies(result.data)
      } else {
        setError(result.error || "Failed to fetch replies")
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch replies")
    } finally {
      setLoading(false)
    }
  }, [replyType, channel, dateRange, assignedSdr, search])

  useEffect(() => {
    fetchMetrics()
    fetchReplies()
  }, [fetchMetrics, fetchReplies])

  const handleResetFilters = () => {
    setReplyType("All")
    setChannel("All")
    setDateRange("30")
    setAssignedSdr("All")
    setSearch("")
  }

  const handleViewReply = (reply: Reply) => {
    setSelectedReply(reply)
    setDrawerOpen(true)
  }

  const handleRefresh = () => {
    fetchMetrics()
    fetchReplies()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Replies</h1>
          <p className="text-muted-foreground">
            All inbound replies from outreach campaigns
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline" size="sm" disabled={loading}>
          <RefreshCw
            className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Error State */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <Card className="border-destructive">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <p>{error}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Metrics */}
      <ReplyMetrics metrics={metrics} loading={metricsLoading} />

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>
            Filter replies by type, channel, date range, and more
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ReplyFilters
            replyType={replyType}
            channel={channel}
            dateRange={dateRange}
            assignedSdr={assignedSdr}
            search={search}
            onReplyTypeChange={setReplyType}
            onChannelChange={setChannel}
            onDateRangeChange={setDateRange}
            onAssignedSdrChange={setAssignedSdr}
            onSearchChange={setSearch}
            onReset={handleResetFilters}
            sdrOptions={sdrOptions}
          />
        </CardContent>
      </Card>

      {/* Replies Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Replies</CardTitle>
          <CardDescription>
            {!loading && replies.length > 0
              ? `${replies.length} reply${replies.length !== 1 ? "ies" : ""} found`
              : "Loading replies..."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RepliesTable
            replies={replies}
            onViewReply={handleViewReply}
            loading={loading}
          />
        </CardContent>
      </Card>

      {/* Reply Detail Drawer */}
      <ReplyDetailDrawer
        reply={selectedReply}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onStatusUpdate={() => {
          fetchMetrics()
          fetchReplies()
        }}
      />
    </div>
  )
}

