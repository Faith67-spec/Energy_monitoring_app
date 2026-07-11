"use client"

import { useEffect, useState } from "react"
import { ArrowDownIcon, ArrowUpIcon, BoltIcon } from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { generateRoomData } from "@/lib/mock-data"
import type { Floor, Hostel } from "@/types"
import { formatEnergy, getEnergyStatusColor } from "@/lib/utils"

interface EnergyStatsProps {
  hostel?: Hostel
  floor?: Floor
  room?: number
}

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

export function EnergyStats({ hostel, floor, room }: EnergyStatsProps) {
  const [data, setData] = useState<{
    currentConsumption: number
    dailyAverage: number
    monthlyTotal: number
    threshold: number
    percentChange: number
  }>({
    currentConsumption: 0,
    dailyAverage: 0,
    monthlyTotal: 0,
    threshold: 0,
    percentChange: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // In a real app, this would be a fetch from an API
    setIsLoading(true)

    // Simulate API delay
    const timer = setTimeout(() => {
      const allData = generateRoomData()

      // Filter data based on props
      let filteredData = allData
      if (hostel) {
        filteredData = filteredData.filter((item) => item.hostel === hostel)
      }
      if (floor) {
        filteredData = filteredData.filter((item) => item.floor === floor)
      }
      if (room) {
        filteredData = filteredData.filter((item) => item.roomNumber === room)
      }

      // Calculate aggregated stats
      const totalRooms = filteredData.length
      if (totalRooms === 0) return

      const currentConsumption = filteredData.reduce((sum, item) => sum + item.currentConsumption, 0)
      const dailyAverage = filteredData.reduce((sum, item) => sum + item.dailyAverage, 0)
      const monthlyTotal = filteredData.reduce((sum, item) => sum + item.monthlyTotal, 0)
      const threshold = filteredData.reduce((sum, item) => sum + item.threshold, 0)

      // Calculate percent change (current vs average)
      const percentChange = ((currentConsumption - dailyAverage) / dailyAverage) * 100

      setData({
        currentConsumption: totalRooms > 1 ? currentConsumption / totalRooms : currentConsumption,
        dailyAverage: totalRooms > 1 ? dailyAverage / totalRooms : dailyAverage,
        monthlyTotal: totalRooms > 1 ? monthlyTotal / totalRooms : monthlyTotal,
        threshold: totalRooms > 1 ? threshold / totalRooms : threshold,
        percentChange,
      })

      setIsLoading(false)
    }, 800)

    return () => clearTimeout(timer)
  }, [hostel, floor, room])

  const title = room
    ? `Room ${room} Energy Stats`
    : floor
      ? `${floor} Floor Energy Stats`
      : hostel
        ? `${hostel} Hostel Energy Stats`
        : "Overall Energy Stats"

  const description = "Current consumption and averages"

  const statusColor = getEnergyStatusColor(data.currentConsumption, data.threshold)

  return (
    <motion.div
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Consumption</CardTitle>
            <BoltIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-10 w-24 animate-pulse rounded-md bg-muted"></div>
            ) : (
              <>
                <div className={`text-2xl font-bold ${statusColor}`}>{formatEnergy(data.currentConsumption)}</div>
                <p className="text-xs text-muted-foreground">Threshold: {formatEnergy(data.threshold)}</p>
                <div className="mt-2 flex items-center text-xs">
                  {data.percentChange > 0 ? (
                    <>
                      <ArrowUpIcon className="mr-1 h-3 w-3 text-red-500" />
                      <span className="text-red-500">{Math.abs(data.percentChange).toFixed(1)}% from average</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownIcon className="mr-1 h-3 w-3 text-green-500" />
                      <span className="text-green-500">{Math.abs(data.percentChange).toFixed(1)}% from average</span>
                    </>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Average</CardTitle>
            <BoltIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-10 w-24 animate-pulse rounded-md bg-muted"></div>
            ) : (
              <>
                <div className="text-2xl font-bold">{formatEnergy(data.dailyAverage)}</div>
                <p className="text-xs text-muted-foreground">Based on last 7 days</p>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Total</CardTitle>
            <BoltIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-10 w-24 animate-pulse rounded-md bg-muted"></div>
            ) : (
              <>
                <div className="text-2xl font-bold">{formatEnergy(data.monthlyTotal)}</div>
                <p className="text-xs text-muted-foreground">Projected for this month</p>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Energy Status</CardTitle>
            <BoltIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-10 w-24 animate-pulse rounded-md bg-muted"></div>
            ) : (
              <>
                <div className={`text-2xl font-bold ${statusColor}`}>
                  {data.currentConsumption > data.threshold
                    ? "Over Limit"
                    : data.currentConsumption > data.threshold * 0.8
                      ? "Warning"
                      : "Good"}
                </div>
                <p className="text-xs text-muted-foreground">
                  {data.currentConsumption > data.threshold
                    ? `${((data.currentConsumption / data.threshold - 1) * 100).toFixed(1)}% over threshold`
                    : `${((1 - data.currentConsumption / data.threshold) * 100).toFixed(1)}% below threshold`}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
