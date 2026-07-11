"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { HostelSelector } from "@/components/hostel-selector"
import { EnergyStats } from "@/components/energy-stats"
import { EnergyConsumptionChart } from "@/components/energy-consumption-chart"
import { RoomGrid } from "@/components/room-grid"
import { currentUser } from "@/lib/mock-data"
import type { Floor, Hostel } from "@/types"

export default function Monitoring() {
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
          <h2 className="text-3xl font-bold tracking-tight">Energy Monitoring</h2>
          {!isStudent && <HostelSelector onSelectionChange={setSelection} />}
        </div>

        <EnergyStats hostel={view.hostel} floor={view.floor} room={view.room} />

        <div className="grid gap-4">
          <EnergyConsumptionChart hostel={view.hostel} floor={view.floor} room={view.room} days={30} />
        </div>

        {view.hostel && view.floor && !view.room && (
          <div className="mt-8">
            <h3 className="text-xl font-bold mb-4">
              {view.hostel} Hostel - {view.floor} Floor Rooms
            </h3>
            <RoomGrid hostel={view.hostel} floor={view.floor} />
          </div>
        )}
      </div>
    </div>
  )
}
