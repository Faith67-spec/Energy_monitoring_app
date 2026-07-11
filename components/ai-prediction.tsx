"use client"

import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { generatePredictions } from "@/lib/mock-data"
import type { EnergyPrediction, Floor, Hostel } from "@/types"

interface AIPredictionProps {
  hostel?: Hostel
  floor?: Floor
  room?: number
  days?: number
}

export function AIPrediction({ hostel, floor, room, days = 7 }: AIPredictionProps) {
  const [data, setData] = useState<EnergyPrediction[]>([])

  useEffect(() => {
    // In a real app, this would be a fetch from an API with the specific filters
    setData(generatePredictions(days))
  }, [hostel, floor, room, days])

  const title = room
    ? `AI Prediction for Room ${room}`
    : floor
      ? `AI Prediction for ${floor} Floor`
      : hostel
        ? `AI Prediction for ${hostel} Hostel`
        : "AI Energy Consumption Prediction"

  const description = "Predicted energy consumption for the next 7 days"

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ChartContainer
          config={{
            predicted: {
              label: "Predicted (kWh)",
              color: "hsl(var(--chart-1))",
            },
            actual: {
              label: "Actual (kWh)",
              color: "hsl(var(--chart-2))",
            },
          }}
          className="h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return `${date.getDate()}/${date.getMonth() + 1}`
                }}
              />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="predicted"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#EC4899"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium">AI Recommendations:</h4>
          <ul className="text-sm text-muted-foreground space-y-1 ml-5 list-disc">
            <li>Expected 5% reduction in consumption if AC is set to 24°C</li>
            <li>Potential savings of 12% by turning off lights during daylight hours</li>
            <li>Predicted peak usage on weekends - consider energy-intensive activities on weekdays</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
