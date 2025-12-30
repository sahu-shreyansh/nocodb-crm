"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

interface ReplyFiltersProps {
  replyType: string
  channel: string
  dateRange: string
  assignedSdr: string
  search: string
  onReplyTypeChange: (value: string) => void
  onChannelChange: (value: string) => void
  onDateRangeChange: (value: string) => void
  onAssignedSdrChange: (value: string) => void
  onSearchChange: (value: string) => void
  onReset: () => void
  sdrOptions: string[]
}

export function ReplyFilters({
  replyType,
  channel,
  dateRange,
  assignedSdr,
  search,
  onReplyTypeChange,
  onChannelChange,
  onDateRangeChange,
  onAssignedSdrChange,
  onSearchChange,
  onReset,
  sdrOptions,
}: ReplyFiltersProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by lead name, email, or company..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Reply Type */}
        <Select value={replyType} onChange={(e) => onReplyTypeChange(e.target.value)}>
          <option value="All">All Reply Types</option>
          <option value="Positive">Positive</option>
          <option value="Neutral">Neutral</option>
          <option value="Negative">Negative</option>
        </Select>

        {/* Channel */}
        <Select value={channel} onChange={(e) => onChannelChange(e.target.value)}>
          <option value="All">All Channels</option>
          <option value="Email">Email</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="WhatsApp">WhatsApp</option>
        </Select>

        {/* Date Range */}
        <Select value={dateRange} onChange={(e) => onDateRangeChange(e.target.value)}>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </Select>

        {/* Assigned SDR */}
        <Select
          value={assignedSdr}
          onChange={(e) => onAssignedSdrChange(e.target.value)}
        >
          <option value="All">All SDRs</option>
          {sdrOptions.map((sdr) => (
            <option key={sdr} value={sdr}>
              {sdr}
            </option>
          ))}
        </Select>

        {/* Reset Button */}
        <Button variant="outline" onClick={onReset}>
          Reset
        </Button>
      </div>
    </motion.div>
  )
}

