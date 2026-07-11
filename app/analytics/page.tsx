"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { HostelSelector } from "@/components/hostel-selector"
import { EnergyConsumptionChart } from "@/components/energy-consumption-chart"
import { AIPrediction } from "@/components/ai-prediction"
import { currentUser } from "@/lib/mock-data"
import type { Floor, Hostel } from "@/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Analytics() {
  const [selection, setSelection] = useState<{
    hostel: Hostel | null
    floor: Floor | null
    room: number | null
  }>({
    hostel: null,
    floor: null,
    room: null,
  })

  const isStudent = currentUser.role === "student"

  // For students, we would pre-select their hostel, floor, and room
  // This is just a simulation - in a real app, this would come from auth
  const studentView = isStudent && {
    hostel: "Ganga" as Hostel,
    floor: "2nd" as Floor,
    room: 15,
  }

  // Use either the student's fixed view or the selected view
  const view = studentView || selection

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={currentUser} />
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Energy Analytics</h2>
          {!isStudent && <HostelSelector onSelectionChange={setSelection} />}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <EnergyConsumptionChart hostel={view.hostel} floor={view.floor} room={view.room} days={30} />

          <AIPrediction hostel={view.hostel} floor={view.floor} room={view.room} days={14} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Energy Conservation Tips</CardTitle>
            <CardDescription>AI-powered recommendations based on your usage patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg border p-4">
                <h3 className="text-lg font-medium mb-2">Peak Usage Times</h3>
                <p className="text-sm text-muted-foreground">
                  Your energy consumption peaks between 6-8 PM. Consider spreading high-energy activities throughout the
                  day to reduce peak load.
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <h3 className="text-lg font-medium mb-2">Device Usage</h3>
                <p className="text-sm text-muted-foreground">
                  Air conditioning accounts for approximately 60% of your energy usage. Setting your AC to 24°C instead
                  of 22°C can save up to 10% energy.
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <h3 className="text-lg font-medium mb-2">Behavioral Patterns</h3>
                <p className="text-sm text-muted-foreground">
                  We've detected lights remain on during daylight hours. Using natural light can reduce your consumption
                  by up to 15%.
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <h3 className="text-lg font-medium mb-2">Seasonal Adjustments</h3>
                <p className="text-sm text-muted-foreground">
                  As summer approaches, your energy usage is predicted to increase by 20%. Consider using fans instead
                  of AC when possible.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
