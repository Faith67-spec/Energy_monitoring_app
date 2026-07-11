"use client"

import { useEffect, useState } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { generateEnergyData } from "@/lib/mock-data"
import type { Floor, Hostel } from "@/types"

interface EnergyConsumptionChartProps {
  hostel?: Hostel
  floor?: Floor
  room?: number
  days?: number
}

export function EnergyConsumptionChart({ hostel, floor, room, days = 7 }: EnergyConsumptionChartProps) {
  const [data, setData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // In a real app, this would be a fetch from an API
    setIsLoading(true)

    // Simulate API delay
    const timer = setTimeout(() => {
      const allData = generateEnergyData(days)

      // Filter data based on props
      let filteredData = allData
      if (hostel) {
        filteredData = filteredData.filter((item) => item.hostel === hostel)
      }
      if (floor) {
        filteredData = filteredData.filter((item) => item.floor === floor)
      }
      if (room) {
        filteredData = filteredData.filter((item) => item.room === room)
      }

      // Group by date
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
      const chartData = Object.values(groupedData).sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
      )

      setData(chartData)
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [hostel, floor, room, days])

  const title = room
    ? `Room ${room} Energy Consumption`
    : floor
      ? `${floor} Floor Energy Consumption`
      : hostel
        ? `${hostel} Hostel Energy Consumption`
        : "Overall Energy Consumption"

  const description = room
    ? `Daily energy consumption for Room ${room}`
    : floor
      ? `Daily energy consumption for ${floor} Floor`
      : hostel
        ? `Daily energy consumption for ${hostel} Hostel`
        : "Daily energy consumption across all hostels"

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer
            config={{
              consumption: {
                label: "Consumption (kWh)",
                color: "hsl(var(--chart-1))",
              },
              threshold: {
                label: "Threshold (kWh)",
                color: "hsl(var(--chart-2))",
              },
            }}
            className="h-[300px]"
          >
            {isLoading ? (
              <div className="flex h-full w-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorConsumption" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorThreshold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EC4899" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) => {
                      const date = new Date(value)
                      return `${date.getDate()}/${date.getMonth() + 1}`
                    }}
                  />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="consumption"
                    stroke="#10B981"
                    fillOpacity={1}
                    fill="url(#colorConsumption)"
                  />
                  <Area
                    type="monotone"
                    dataKey="threshold"
                    stroke="#EC4899"
                    fillOpacity={1}
                    fill="url(#colorThreshold)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </ChartContainer>
        </CardContent>
      </Card>
    </motion.div>
  )
}
