"use client"

import { motion } from "framer-motion"
import { MessageSquare, ThumbsUp, TrendingUp, Clock } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface ReplyMetricsProps {
  metrics: {
    totalReplies: number
    positiveReplies: number
    responseRate: number
    avgResponseTime: number
  }
  loading?: boolean
}

export function ReplyMetrics({ metrics, loading }: ReplyMetricsProps) {
  const cards = [
    {
      title: "Total Replies",
      value: metrics.totalReplies,
      icon: MessageSquare,
      description: "All inbound replies",
    },
    {
      title: "Positive Replies",
      value: metrics.positiveReplies,
      icon: ThumbsUp,
      description: "Positive sentiment",
    },
    {
      title: "Response Rate",
      value: `${metrics.responseRate}%`,
      icon: TrendingUp,
      description: "% replies / outreach sent",
    },
    {
      title: "Avg Response Time",
      value: `${metrics.avgResponseTime}h`,
      icon: Clock,
      description: "Hours to first reply",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            className="cursor-pointer"
          >
            <Card className="rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {card.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-2">
                    <div className="h-8 w-20 bg-muted animate-pulse rounded" />
                    <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-bold">{card.value}</div>
                    <p className="text-xs text-muted-foreground">
                      {card.description}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </div>
  )
}

