"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { HostelSelector } from "@/components/hostel-selector"
import { EnergyStats } from "@/components/energy-stats"
import { EnergyConsumptionChart } from "@/components/energy-consumption-chart"
import { RoomGrid } from "@/components/room-grid"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent } from "@/components/ui/card"
import { PenToolIcon as Tool, AlertTriangle, Zap, Settings } from "lucide-react"
import { useRouter } from "next/navigation"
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

export default function MaintenanceDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  const [selection, setSelection] = useState<{
    hostel: Hostel | null
    floor: Floor | null
    room: number | null
  }>({
    hostel: null,
    floor: null,
    room: null,
  })

  // Use the selected view
  const view = selection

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
          <h2 className="text-3xl font-bold tracking-tight">Maintenance Dashboard</h2>
          <HostelSelector onSelectionChange={setSelection} />
        </motion.div>

        <motion.div variants={itemVariants}>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card
              className="bg-gradient-to-br from-orange-500/10 to-red-500/10 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push("/maintenance-tasks")}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Tool className="h-12 w-12 mb-4 text-orange-500" />
                <h3 className="text-xl font-bold">Maintenance Tasks</h3>
                <p className="text-sm text-muted-foreground mt-2">View and manage maintenance tasks</p>
              </CardContent>
            </Card>

            <Card
              className="bg-gradient-to-br from-red-500/10 to-pink-500/10 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push("/alerts")}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <AlertTriangle className="h-12 w-12 mb-4 text-red-500" />
                <h3 className="text-xl font-bold">Critical Alerts</h3>
                <p className="text-sm text-muted-foreground mt-2">View and respond to critical alerts</p>
              </CardContent>
            </Card>

            <Card
              className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push("/energy-monitoring")}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Zap className="h-12 w-12 mb-4 text-blue-500" />
                <h3 className="text-xl font-bold">Energy Monitoring</h3>
                <p className="text-sm text-muted-foreground mt-2">Real-time energy monitoring</p>
              </CardContent>
            </Card>

            <Card
              className="bg-gradient-to-br from-green-500/10 to-teal-500/10 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push("/threshold-config")}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Settings className="h-12 w-12 mb-4 text-green-500" />
                <h3 className="text-xl font-bold">System Settings</h3>
                <p className="text-sm text-muted-foreground mt-2">Configure system parameters</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <EnergyStats hostel={view.hostel} floor={view.floor} room={view.room} />
        </motion.div>

        <motion.div className="grid gap-4" variants={itemVariants}>
          <EnergyConsumptionChart hostel={view.hostel} floor={view.floor} room={view.room} days={30} />
        </motion.div>

        {view.hostel && view.floor && !view.room && (
          <motion.div className="mt-8" variants={itemVariants}>
            <h3 className="text-xl font-bold mb-4">
              {view.hostel} Hostel - {view.floor} Floor Rooms
            </h3>
            <RoomGrid hostel={view.hostel} floor={view.floor} />
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
