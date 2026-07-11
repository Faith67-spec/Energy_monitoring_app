"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { HostelSelector } from "@/components/hostel-selector"
import { Download, FileText, BarChart3 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { hostels, generateRoomData, generateEnergyData } from "@/lib/mock-data"
import { formatEnergy } from "@/lib/utils"
import type { Floor, Hostel } from "@/types"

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

// Colors for pie chart
const COLORS = ["#10B981", "#EC4899", "#3B82F6", "#F59E0B", "#8B5CF6", "#EF4444"]

export default function ReportsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [selection, setSelection] = useState<{
    hostel: Hostel | null
    floor: Floor | null
    room: number | null
  }>({
    hostel: null,
    floor: null,
    room: null,
  })
  const [timeRange, setTimeRange] = useState("month")
  const [reportType, setReportType] = useState("consumption")
  const [isLoading, setIsLoading] = useState(true)
  const [consumptionData, setConsumptionData] = useState<any[]>([])
  const [comparisonData, setComparisonData] = useState<any[]>([])
  const [distributionData, setDistributionData] = useState<any[]>([])

  useEffect(() => {
    setIsLoading(true)

    // Simulate API call delay
    setTimeout(() => {
      // Generate data based on selection and report type
      generateReportData()
      setIsLoading(false)
    }, 1000)
  }, [selection, timeRange, reportType])

  const generateReportData = () => {
    // Generate consumption data
    const allEnergyData = generateEnergyData(90) // 3 months of data
    const allRoomData = generateRoomData()

    // Filter data based on selection
    let filteredEnergyData = allEnergyData
    let filteredRoomData = allRoomData

    if (selection.hostel) {
      filteredEnergyData = filteredEnergyData.filter((item) => item.hostel === selection.hostel)
      filteredRoomData = filteredRoomData.filter((item) => item.hostel === selection.hostel)
    }

    if (selection.floor) {
      filteredEnergyData = filteredEnergyData.filter((item) => item.floor === selection.floor)
      filteredRoomData = filteredRoomData.filter((item) => item.floor === selection.floor)
    }

    if (selection.room) {
      filteredEnergyData = filteredEnergyData.filter((item) => item.room === selection.room)
      filteredRoomData = filteredRoomData.filter((item) => item.roomNumber === selection.room)
    }

    // Process consumption data
    processConsumptionData(filteredEnergyData)

    // Process comparison data
    processComparisonData(filteredRoomData)

    // Process distribution data
    processDistributionData(filteredRoomData)
  }

  const processConsumptionData = (data: any[]) => {
    // Group data by day
    const groupedData: Record<string, { date: string; consumption: number; threshold: number }> = {}

    data.forEach((item) => {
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

    setConsumptionData(result)
  }

  const processComparisonData = (data: any[]) => {
    // Group data by hostel
    const groupedData: Record<string, { name: string; consumption: number; rooms: number }> = {}

    hostels.forEach((hostel) => {
      groupedData[hostel] = {
        name: hostel,
        consumption: 0,
        rooms: 0,
      }
    })

    data.forEach((item) => {
      groupedData[item.hostel].consumption += item.currentConsumption
      groupedData[item.hostel].rooms += 1
    })

    // Calculate average consumption per room
    const result = Object.values(groupedData).map((item) => ({
      ...item,
      averageConsumption: item.rooms > 0 ? item.consumption / item.rooms : 0,
    }))

    setComparisonData(result)
  }

  const processDistributionData = (data: any[]) => {
    // Count rooms by consumption range
    const ranges = [
      { name: "0-2 kWh", min: 0, max: 2, value: 0 },
      { name: "2-4 kWh", min: 2, max: 4, value: 0 },
      { name: "4-6 kWh", min: 4, max: 6, value: 0 },
      { name: "6-8 kWh", min: 6, max: 8, value: 0 },
      { name: "8-10 kWh", min: 8, max: 10, value: 0 },
      { name: "10+ kWh", min: 10, max: Number.POSITIVE_INFINITY, value: 0 },
    ]

    data.forEach((item) => {
      const range = ranges.find((range) => item.currentConsumption >= range.min && item.currentConsumption < range.max)

      if (range) {
        range.value += 1
      }
    })

    setDistributionData(ranges)
  }

  const handleGenerateReport = () => {
    toast({
      title: "Report Generated",
      description: "The report has been generated and is ready for download.",
    })
  }

  const handleDownloadReport = () => {
    toast({
      title: "Report Downloaded",
      description: "The report has been downloaded successfully.",
    })
  }

  // Format date for chart display
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  // Check if user is authorized
  if (user?.role !== "warden") {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Access Denied</CardTitle>
              <CardDescription>You don't have permission to access this page.</CardDescription>
            </CardHeader>
            <CardContent>
              <p>This page is only accessible to wardens.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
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
          <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
          <p className="text-muted-foreground">Generate and view energy consumption reports.</p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle>Report Configuration</CardTitle>
              <CardDescription>Configure the parameters for your report.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2">
                  <Label htmlFor="report-type">Report Type</Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger id="report-type">
                      <SelectValue placeholder="Select report type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="consumption">Consumption Report</SelectItem>
                      <SelectItem value="comparison">Hostel Comparison</SelectItem>
                      <SelectItem value="distribution">Consumption Distribution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time-range">Time Range</Label>
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger id="time-range">
                      <SelectValue placeholder="Select time range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week">Last 7 Days</SelectItem>
                      <SelectItem value="month">Last 30 Days</SelectItem>
                      <SelectItem value="quarter">Last 90 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Location Filter</Label>
                  <HostelSelector onSelectionChange={setSelection} />
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <Button onClick={handleGenerateReport} className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span>Generate Report</span>
                </Button>
                <Button variant="outline" onClick={handleDownloadReport} className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  <span>Download Report</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Tabs defaultValue="chart" className="space-y-4">
            <TabsList>
              <TabsTrigger value="chart" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                <span>Chart View</span>
              </TabsTrigger>
              <TabsTrigger value="table" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span>Table View</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="chart">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {reportType === "consumption"
                      ? "Energy Consumption Over Time"
                      : reportType === "comparison"
                        ? "Hostel Comparison"
                        : "Consumption Distribution"}
                  </CardTitle>
                  <CardDescription>
                    {reportType === "consumption"
                      ? "Energy usage trends over the selected time period"
                      : reportType === "comparison"
                        ? "Comparison of energy usage across different hostels"
                        : "Distribution of rooms by energy consumption range"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center py-16">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    </div>
                  ) : (
                    <div className="h-[500px]">
                      {reportType === "consumption" && consumptionData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={consumptionData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                      ) : reportType === "comparison" && comparisonData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={comparisonData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis label={{ value: "kWh", angle: -90, position: "insideLeft" }} />
                            <Tooltip formatter={(value: number) => [`${value.toFixed(2)} kWh`, "Avg. Consumption"]} />
                            <Legend />
                            <Bar dataKey="averageConsumption" name="Average Consumption per Room" fill="#10B981" />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : reportType === "distribution" && distributionData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={distributionData}
                              cx="50%"
                              cy="50%"
                              labelLine={true}
                              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                              outerRadius={200}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {distributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => [`${value} rooms`, "Count"]} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex justify-center items-center h-full">
                          <p className="text-muted-foreground">No data available for the selected parameters.</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="table">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {reportType === "consumption"
                      ? "Energy Consumption Data"
                      : reportType === "comparison"
                        ? "Hostel Comparison Data"
                        : "Consumption Distribution Data"}
                  </CardTitle>
                  <CardDescription>Tabular view of the report data</CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center py-8">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    </div>
                  ) : (
                    <div className="rounded-md border">
                      {reportType === "consumption" && (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Date</TableHead>
                              <TableHead>Consumption (kWh)</TableHead>
                              <TableHead>Threshold (kWh)</TableHead>
                              <TableHead>Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {consumptionData.length > 0 ? (
                              consumptionData.map((item) => (
                                <TableRow key={item.date}>
                                  <TableCell>{formatDate(item.date)}</TableCell>
                                  <TableCell>{formatEnergy(item.consumption)}</TableCell>
                                  <TableCell>{formatEnergy(item.threshold)}</TableCell>
                                  <TableCell>
                                    {item.consumption > item.threshold ? (
                                      <span className="text-red-500 font-medium">Over Limit</span>
                                    ) : item.consumption > item.threshold * 0.8 ? (
                                      <span className="text-amber-500 font-medium">Warning</span>
                                    ) : (
                                      <span className="text-green-500 font-medium">Good</span>
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))
                            ) : (
                              <TableRow>
                                <TableCell colSpan={4} className="text-center py-4">
                                  No data available for the selected parameters.
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      )}

                      {reportType === "comparison" && (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Hostel</TableHead>
                              <TableHead>Total Consumption (kWh)</TableHead>
                              <TableHead>Number of Rooms</TableHead>
                              <TableHead>Average Consumption (kWh)</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {comparisonData.length > 0 ? (
                              comparisonData.map((item) => (
                                <TableRow key={item.name}>
                                  <TableCell>{item.name}</TableCell>
                                  <TableCell>{formatEnergy(item.consumption)}</TableCell>
                                  <TableCell>{item.rooms}</TableCell>
                                  <TableCell>{formatEnergy(item.averageConsumption)}</TableCell>
                                </TableRow>
                              ))
                            ) : (
                              <TableRow>
                                <TableCell colSpan={4} className="text-center py-4">
                                  No data available for the selected parameters.
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      )}

                      {reportType === "distribution" && (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Consumption Range</TableHead>
                              <TableHead>Number of Rooms</TableHead>
                              <TableHead>Percentage</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {distributionData.length > 0 ? (
                              distributionData.map((item) => {
                                const totalRooms = distributionData.reduce((sum, item) => sum + item.value, 0)
                                const percentage = totalRooms > 0 ? (item.value / totalRooms) * 100 : 0

                                return (
                                  <TableRow key={item.name}>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell>{item.value}</TableCell>
                                    <TableCell>{percentage.toFixed(1)}%</TableCell>
                                  </TableRow>
                                )
                              })
                            ) : (
                              <TableRow>
                                <TableCell colSpan={3} className="text-center py-4">
                                  No data available for the selected parameters.
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </div>
  )
}
