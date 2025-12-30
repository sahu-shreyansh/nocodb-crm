"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

interface DateWiseData {
  date: string
  outreach: number
  replies: number
}

interface StatusDistribution {
  status: string
  count: number
  percentage: number
}

interface TimelineData {
  leadId: number
  leadName: string
  outreachDate: string
  replyDate: string | null
  daysToReply: number | null
}

interface AnalyticsChartsProps {
  dateWiseData: DateWiseData[]
  statusDistribution: StatusDistribution[]
  timelineData: TimelineData[]
}

const outreachChartConfig: ChartConfig = {
  outreach: {
    label: "Outreach",
    color: "var(--chart-1)",
  },
  replies: {
    label: "Replies",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function AnalyticsCharts({
  dateWiseData,
  statusDistribution,
  timelineData,
}: AnalyticsChartsProps) {
  // Format dates for display (show month-day)
  const formattedDateWiseData = dateWiseData.map((item) => ({
    ...item,
    date: new Date(item.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }))

  // Prepare pie chart data
  const pieData = statusDistribution.map((item) => ({
    name: item.status,
    value: item.count,
    percentage: item.percentage,
  }))

  // Prepare Gantt-style timeline data (simplified for visualization)
  const ganttData = timelineData.slice(0, 20).map((item) => ({
    lead: item.leadName.substring(0, 20),
    daysToReply: item.daysToReply || 0,
    hasReply: item.replyDate !== null,
  }))

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Bar Chart: Outreach vs Replies */}
      <Card>
        <CardHeader>
          <CardTitle>Outreach vs Replies</CardTitle>
          <CardDescription>Date-wise comparison (last 30 days)</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={outreachChartConfig} className="h-[300px]">
            <BarChart data={formattedDateWiseData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={12}
              />
              <YAxis fontSize={12} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar dataKey="outreach" fill="var(--color-outreach)" />
              <Bar dataKey="replies" fill="var(--color-replies)" />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Pie Chart: Lead Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Lead Status Distribution</CardTitle>
          <CardDescription>Percentage breakdown by status</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={outreachChartConfig} className="h-[300px]">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <ChartTooltip content={<ChartTooltipContent />} />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Timeline/Gantt Chart: Outreach to Reply */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Outreach to Reply Timeline</CardTitle>
          <CardDescription>
            Days between outreach and reply (top 20 leads with replies)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={outreachChartConfig} className="h-[400px]">
            <BarChart
              data={ganttData}
              layout="vertical"
              margin={{ left: 100, right: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, "dataMax"]} />
              <YAxis
                type="category"
                dataKey="lead"
                width={80}
                fontSize={12}
              />
              <ChartTooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="grid gap-2">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-sm font-medium">
                              Days to Reply
                            </span>
                            <span className="text-sm font-bold">
                              {payload[0].value}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar
                dataKey="daysToReply"
                fill="var(--chart-1)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}

