"use client"

import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { generateLeaderboard } from "@/lib/mock-data"
import type { LeaderboardEntry } from "@/types"
import { formatEnergy } from "@/lib/utils"

// Animation variants
const tableRowVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
    },
  }),
}

export function Leaderboard() {
  const [data, setData] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // In a real app, this would be a fetch from an API
    setIsLoading(true)

    // Simulate API delay
    const timer = setTimeout(() => {
      setData(generateLeaderboard())
      setIsLoading(false)
    }, 1200)

    return () => clearTimeout(timer)
  }, [])

  // Prepare data for chart
  const chartData = data.map((entry) => ({
    name: `${entry.hostel.substring(0, 1)}${entry.floor.substring(0, 1)}-${entry.room}`,
    consumption: entry.consumption,
  }))

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Energy Consumption Leaderboard</CardTitle>
          <CardDescription>Top 10 rooms with highest energy consumption</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            <ChartContainer
              config={{
                consumption: {
                  label: "Consumption (kWh)",
                  color: "hsl(var(--chart-1))",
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
                  <BarChart data={chartData}>
                    <defs>
                      <linearGradient id="colorConsumption" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#EC4899" stopOpacity={0.8} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="consumption"
                      fill="url(#colorConsumption)"
                      radius={[4, 4, 0, 0]}
                      animationDuration={1500}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartContainer>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">Rank</TableHead>
                    <TableHead>Hostel</TableHead>
                    <TableHead>Floor</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead className="text-right">Consumption</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading
                    ? Array.from({ length: 10 }).map((_, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <div className="h-4 w-4 animate-pulse rounded bg-muted"></div>
                          </TableCell>
                          <TableCell>
                            <div className="h-4 w-16 animate-pulse rounded bg-muted"></div>
                          </TableCell>
                          <TableCell>
                            <div className="h-4 w-12 animate-pulse rounded bg-muted"></div>
                          </TableCell>
                          <TableCell>
                            <div className="h-4 w-8 animate-pulse rounded bg-muted"></div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="h-4 w-16 ml-auto animate-pulse rounded bg-muted"></div>
                          </TableCell>
                        </TableRow>
                      ))
                    : data.map((entry, index) => (
                        <motion.tr
                          key={entry.id}
                          custom={index}
                          variants={tableRowVariants}
                          initial="hidden"
                          animate="visible"
                          className={index < 3 ? "bg-muted/30" : ""}
                        >
                          <TableCell className="font-medium">
                            {index < 3 ? (
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-energy-gradient text-white">
                                {index + 1}
                              </span>
                            ) : (
                              index + 1
                            )}
                          </TableCell>
                          <TableCell>{entry.hostel}</TableCell>
                          <TableCell>{entry.floor}</TableCell>
                          <TableCell>{entry.room}</TableCell>
                          <TableCell className="text-right font-medium">{formatEnergy(entry.consumption)}</TableCell>
                        </motion.tr>
                      ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
