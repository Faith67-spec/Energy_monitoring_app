"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { HostelSelector } from "@/components/hostel-selector"
import { EnergyStats } from "@/components/energy-stats"
import { EnergyConsumptionChart } from "@/components/energy-consumption-chart"
import { Leaderboard } from "@/components/leaderboard"
import { AIPrediction } from "@/components/ai-prediction"
import { RoomGrid } from "@/components/room-grid"
import { useAuth } from "@/contexts/auth-context"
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

export default function Dashboard() {
  const { user } = useAuth()
  const [selection, setSelection] = useState<{
    hostel: Hostel | null
    floor: Floor | null
    room: number | null
  }>({
    hostel: null,
    floor: null,
    room: null,
  })

  const isStudent = user?.role === "student"

  // For students, we would pre-select their hostel, floor, and room
  const studentView =
    isStudent && user?.hostel && user?.floor && user?.room
      ? {
          hostel: user.hostel as Hostel,
          floor: user.floor as Floor,
          room: user.room,
        }
      : null

  // Use either the student's fixed view or the selected view
  const view = studentView || selection

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <motion.div
        className="flex-1 space-y-4 p-4 md:p-8 pt-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="flex items-center justify-between" variants={itemVariants}>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          {!isStudent && <HostelSelector onSelectionChange={setSelection} />}
        </motion.div>

        <motion.div variants={itemVariants}>
          <EnergyStats hostel={view.hostel} floor={view.floor} room={view.room} />
        </motion.div>

        <motion.div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" variants={itemVariants}>
          <EnergyConsumptionChart hostel={view.hostel} floor={view.floor} room={view.room} />
          <AIPrediction hostel={view.hostel} floor={view.floor} room={view.room} />
        </motion.div>

        {view.hostel && view.floor && !view.room && (
          <motion.div className="mt-8" variants={itemVariants}>
            <h3 className="text-xl font-bold mb-4">
              {view.hostel} Hostel - {view.floor} Floor Rooms
            </h3>
            <RoomGrid hostel={view.hostel} floor={view.floor} />
          </motion.div>
        )}

        {!view.room && (
          <motion.div className="mt-8" variants={itemVariants}>
            <Leaderboard />
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
