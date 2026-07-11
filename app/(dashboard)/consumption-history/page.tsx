"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { generateEnergyData } from "@/lib/mock-data"
import type { EnergyData } from "@/types"

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
}

export default function ConsumptionHistoryPage() {
  const { user } = useAuth()
  const [timeRange, setTimeRange] = useState("week")
  const [chartData, setChartData] = useState<any[]>([])
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user?.hostel && user?.floor && user?.room) {
      setIsLoading(true)

      // Simulate API call delay
      setTimeout(() => {
        // Get all energy data
        const allData = generateEnergyData(90) // 3 months of data

        // Filter data for the current user's room
        const userRoomData = allData.filter(
          (item) => item.hostel === user.hostel && item.floor === user.floor && item.room === user.room,
        )

        // Process data based on time range
        processChartData(userRoomData, timeRange)
        processMonthlyData(userRoomData)

        setIsLoading(false)
      }, 1000)
    }
  }, [user, timeRange])

  const processChartData = (data: EnergyData[], range: string) => {
    // Sort data by timestamp
    const sortedData = [...data].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

    // Filter data based on time range
    const now = new Date()
    let filteredData: EnergyData[] = []

    if (range === "week") {
      // Last 7 days
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      filteredData = sortedData.filter((item) => new Date(item.timestamp) >= weekAgo)
    } else if (range === "month") {
      // Last 30 days
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      filteredData = sortedData.filter((item) => new Date(item.timestamp) >= monthAgo)
    } else if (range === "year") {
      // Last 365 days (using all available data for demo)
      filteredData = sortedData
    }

    // Group data by day
    const groupedData: Record<string, { date: string; consumption: number; threshold: number }> = {}

    filteredData.forEach((item) => {
      const date = item.timestamp.split("T")[0]

      if (!groupedData[date]) {
        groupedData[date] = {
          date,
          consumption: 0,
          threshold: 0,
        }
      }

      groupedData[date].consumption += item.consumption
      groupedData[date].threshold += item.threshold
    })

    // Convert to array and sort by date
    const result = Object.values(groupedData).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    setChartData(result)
  }

  const processMonthlyData = (data: EnergyData[]) => {
    // Group data by month
    const groupedData: Record<string, { month: string; consumption: number }> = {}

    data.forEach((item) => {
      const date = new Date(item.timestamp)
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

      if (!groupedData[month]) {
        groupedData[month] = {
          month,
          consumption: 0,
        }
      }

      groupedData[month].consumption += item.consumption
    })

    // Convert to array and sort by month
    const result = Object.values(groupedData)
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())
      .map((item) => ({
        ...item,
        monthName: new Date(item.month + "-01").toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      }))

    setMonthlyData(result)
  }

  // Format date for chart display
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <motion.div
        className="flex-1 space-y-4 p-4 md:p-8 pt-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <h2 className="text-3xl font-bold tracking-tight">Consumption History</h2>
          <p className="text-muted-foreground">
            View your historical energy consumption data for {user?.hostel} Hostel, {user?.floor} Floor, Room{" "}
            {user?.room}.
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Tabs defaultValue="daily" className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <TabsList>
                <TabsTrigger value="daily">Daily Usage</TabsTrigger>
                <TabsTrigger value="monthly">Monthly Usage</TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-2">
                <Label htmlFor="time-range" className="whitespace-nowrap">
                  Time Range:
                </Label>
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger id="time-range" className="w-[150px]">
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">Last 7 Days</SelectItem>
                    <SelectItem value="month">Last 30 Days</SelectItem>
                    <SelectItem value="year">Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <TabsContent value="daily">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Energy Consumption</CardTitle>
                  <CardDescription>Your daily energy usage over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center py-16">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    </div>
                  ) : chartData.length > 0 ? (
                    <div className="h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" tickFormatter={formatDate} />
                          <YAxis label={{ value: "kWh", angle: -90, position: "insideLeft" }} />
                          <Tooltip
                            formatter={(value: number) => [`${value.toFixed(2)} kWh`, "Consumption"]}
                            labelFormatter={(label) => formatDate(label)}
                          />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="consumption"
                            name="Energy Usage"
                            stroke="#10B981"
                            activeDot={{ r: 8 }}
                            strokeWidth={2}
                          />
                          <Line
                            type="monotone"
                            dataKey="threshold"
                            name="Threshold"
                            stroke="#EC4899"
                            strokeDasharray="5 5"
                            strokeWidth={2}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex justify-center py-16">
                      <p className="text-muted-foreground">No data available for the selected time range.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="monthly">
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Energy Consumption</CardTitle>
                  <CardDescription>Your monthly energy usage over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center py-16">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    </div>
                  ) : monthlyData.length > 0 ? (
                    <div className="h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="monthName" />
                          <YAxis label={{ value: "kWh", angle: -90, position: "insideLeft" }} />
                          <Tooltip formatter={(value: number) => [`${value.toFixed(2)} kWh`, "Consumption"]} />
                          <Legend />
                          <Bar dataKey="consumption" name="Energy Usage" fill="#10B981" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex justify-center py-16">
                      <p className="text-muted-foreground">No data available for the selected time range.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle>Energy Usage Insights</CardTitle>
              <CardDescription>Analysis of your energy consumption patterns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">Peak Usage Times</h3>
                  <p className="text-muted-foreground">
                    Your energy consumption typically peaks between 6-8 PM. Consider spreading high-energy activities
                    throughout the day to reduce peak load.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium">Monthly Trends</h3>
                  <p className="text-muted-foreground">
                    Your energy usage has{" "}
                    {monthlyData.length > 1 &&
                    monthlyData[monthlyData.length - 1].consumption > monthlyData[monthlyData.length - 2].consumption
                      ? "increased"
                      : "decreased"}{" "}
                    compared to the previous month.
                    {monthlyData.length > 1 &&
                    monthlyData[monthlyData.length - 1].consumption > monthlyData[monthlyData.length - 2].consumption
                      ? " Try implementing some of our energy-saving tips to reduce your consumption."
                      : " Great job! Keep up the good work in conserving energy."}
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium">Threshold Compliance</h3>
                  <p className="text-muted-foreground">
                    {chartData.some((day) => day.consumption > day.threshold)
                      ? "You've exceeded your energy threshold on some days. Try to keep your daily consumption below the threshold to avoid penalties."
                      : "You've stayed within your energy threshold consistently. Keep up the good work!"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  )
}
