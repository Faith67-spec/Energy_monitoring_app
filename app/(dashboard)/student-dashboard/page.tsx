"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { EnergyStats } from "@/components/energy-stats"
import { EnergyConsumptionChart } from "@/components/energy-consumption-chart"
import { AIPrediction } from "@/components/ai-prediction"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Lightbulb, TrendingDown, Award, History } from "lucide-react"
import { useRouter } from "next/navigation"
import { generateRoomData } from "@/lib/mock-data"
import { formatEnergy, getEnergyStatusColor } from "@/lib/utils"
import type { RoomData } from "@/types"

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

export default function StudentDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  const [roomData, setRoomData] = useState<RoomData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.hostel && user?.floor && user?.room) {
      // Simulate fetching room data
      setTimeout(() => {
        const allRooms = generateRoomData()
        const userRoom = allRooms.find(
          (room) => room.hostel === user.hostel && room.floor === user.floor && room.roomNumber === user.room,
        )

        if (userRoom) {
          setRoomData(userRoom)
        }
        setLoading(false)
      }, 1000)
    }
  }, [user])

  if (!user?.hostel || !user?.floor || !user?.room) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Room Not Assigned</CardTitle>
              <CardDescription>You don't have a room assigned to your account.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">Please contact your hostel warden to assign a room to your account.</p>
              <Button onClick={() => router.push("/profile")}>View Profile</Button>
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
          <h2 className="text-3xl font-bold tracking-tight">My Room Dashboard</h2>
          <p className="text-muted-foreground">
            {user.hostel} Hostel, {user.floor} Floor, Room {user.room}
          </p>
        </motion.div>

        {loading ? (
          <div className="h-20 flex items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          </div>
        ) : roomData ? (
          <motion.div variants={itemVariants} className="mb-8">
            <Card className="bg-gradient-to-br from-energy-green/10 to-energy-pink/10">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div>
                    <h3 className="text-2xl font-bold">Current Energy Status</h3>
                    <p className="text-muted-foreground">Your room's energy consumption</p>
                  </div>
                  <div className="text-center">
                    <div
                      className={`text-4xl font-bold ${getEnergyStatusColor(roomData.currentConsumption, roomData.threshold)}`}
                    >
                      {formatEnergy(roomData.currentConsumption)}
                    </div>
                    <p className="text-sm text-muted-foreground">Threshold: {formatEnergy(roomData.threshold)}</p>
                    <div className="mt-2 text-sm">
                      {roomData.currentConsumption > roomData.threshold ? (
                        <span className="text-red-500 font-medium">Over Limit</span>
                      ) : roomData.currentConsumption > roomData.threshold * 0.8 ? (
                        <span className="text-amber-500 font-medium">Approaching Limit</span>
                      ) : (
                        <span className="text-green-500 font-medium">Within Limit</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : null}

        <motion.div variants={itemVariants}>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card
              className="bg-gradient-to-br from-green-500/10 to-teal-500/10 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push("/energy-tips")}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Lightbulb className="h-12 w-12 mb-4 text-green-500" />
                <h3 className="text-xl font-bold">Energy Saving Tips</h3>
                <p className="text-sm text-muted-foreground mt-2">Learn how to reduce your energy consumption</p>
              </CardContent>
            </Card>

            <Card
              className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push("/consumption-history")}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <History className="h-12 w-12 mb-4 text-blue-500" />
                <h3 className="text-xl font-bold">Consumption History</h3>
                <p className="text-sm text-muted-foreground mt-2">View your historical energy usage</p>
              </CardContent>
            </Card>

            <Card
              className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push("/leaderboard")}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Award className="h-12 w-12 mb-4 text-purple-500" />
                <h3 className="text-xl font-bold">Leaderboard</h3>
                <p className="text-sm text-muted-foreground mt-2">See how you rank against others</p>
              </CardContent>
            </Card>

            <Card
              className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push("/reduction-goals")}
            >
              <CardContent className="p-6 flex flex-col items-center text-center">
                <TrendingDown className="h-12 w-12 mb-4 text-amber-500" />
                <h3 className="text-xl font-bold">Reduction Goals</h3>
                <p className="text-sm text-muted-foreground mt-2">Set and track your energy reduction goals</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <EnergyStats hostel={user.hostel} floor={user.floor} room={user.room} />
        </motion.div>

        <motion.div className="grid gap-4 md:grid-cols-2" variants={itemVariants}>
          <EnergyConsumptionChart hostel={user.hostel} floor={user.floor} room={user.room} />
          <AIPrediction hostel={user.hostel} floor={user.floor} room={user.room} />
        </motion.div>
      </motion.div>
    </div>
  )
}
