import { Suspense } from "react"
import { BarChart3, TrendingUp, Users, Mail, Reply } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AnalyticsCharts } from "@/components/analytics-charts"
import { AnalyticsMetrics } from "@/components/analytics-metrics"

async function getDashboardData() {
  try {
    // Import the API handler directly for server-side data fetching
    const { GET } = await import("@/app/api/dashboard/route")
    const response = await GET()
    const result = await response.json()

    if (!result.success) {
      throw new Error(result.error || "Failed to fetch dashboard data")
    }

    return result.data
  } catch (error) {
    console.error("Error fetching dashboard data:", error)
    // Return empty data structure on error
    return {
      metrics: {
        totalLeads: 0,
        outreachSent: 0,
        replies: 0,
        positiveRepliesPercent: 0,
      },
      dateWiseData: [],
      statusDistribution: [],
      timelineData: [],
    }
  }
}

export default async function AnalyticsPage() {
  const dashboardData = await getDashboardData()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Comprehensive insights into your CRM performance
        </p>
      </div>

      <Suspense fallback={<AnalyticsMetricsSkeleton />}>
        <AnalyticsMetrics metrics={dashboardData.metrics} />
      </Suspense>

      <Suspense fallback={<AnalyticsChartsSkeleton />}>
        <AnalyticsCharts
          dateWiseData={dashboardData.dateWiseData}
          statusDistribution={dashboardData.statusDistribution}
          timelineData={dashboardData.timelineData}
        />
      </Suspense>
    </div>
  )
}

function AnalyticsMetricsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="h-4 w-24 bg-muted animate-pulse rounded" />
            <div className="h-4 w-4 bg-muted animate-pulse rounded" />
          </CardHeader>
          <CardContent>
            <div className="h-8 w-16 bg-muted animate-pulse rounded mb-2" />
            <div className="h-3 w-32 bg-muted animate-pulse rounded" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function AnalyticsChartsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="h-6 w-48 bg-muted animate-pulse rounded mb-2" />
          <div className="h-4 w-64 bg-muted animate-pulse rounded" />
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-muted animate-pulse rounded" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <div className="h-6 w-48 bg-muted animate-pulse rounded mb-2" />
          <div className="h-4 w-64 bg-muted animate-pulse rounded" />
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-muted animate-pulse rounded" />
        </CardContent>
      </Card>
    </div>
  )
}

