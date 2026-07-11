"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { generateRoomData } from "@/lib/mock-data"
import type { Floor, Hostel, RoomData } from "@/types"
import { formatEnergy, getEnergyStatusColor } from "@/lib/utils"

interface RoomGridProps {
  hostel: Hostel
  floor: Floor
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.02,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
    },
  },
}

export function RoomGrid({ hostel, floor }: RoomGridProps) {
  const [rooms, setRooms] = useState<RoomData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // In a real app, this would be a fetch from an API
    setIsLoading(true)

    // Simulate API delay
    const timer = setTimeout(() => {
      const allRooms = generateRoomData()

      // Filter rooms by hostel and floor
      const filteredRooms = allRooms.filter((room) => room.hostel === hostel && room.floor === floor)

      setRooms(filteredRooms)
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [hostel, floor])

  if (isLoading) {
    return (
      <div className="grid grid-cols-5 gap-4">
        {Array.from({ length: 25 }).map((_, index) => (
          <Card key={index} className="animate-pulse">
            <CardContent className="p-4 text-center">
              <div className="h-6 w-16 mx-auto mb-2 bg-muted rounded"></div>
              <div className="h-4 w-12 mx-auto mb-1 bg-muted rounded"></div>
              <div className="h-3 w-20 mx-auto bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <motion.div className="grid grid-cols-5 gap-4" variants={containerVariants} initial="hidden" animate="visible">
      {rooms.map((room) => {
        const statusColor = getEnergyStatusColor(room.currentConsumption, room.threshold)

        return (
          <motion.div key={room.id} variants={itemVariants}>
            <Card
              className={`cursor-pointer hover:shadow-md transition-shadow ${
                room.exceedsThreshold ? "border-red-500 hover:border-red-600" : ""
              }`}
            >
              <CardContent className="p-4 text-center">
                <div className="text-lg font-bold">Room {room.roomNumber}</div>
                <div className={`text-sm font-medium ${statusColor}`}>{formatEnergy(room.currentConsumption)}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {room.exceedsThreshold ? "Over Limit" : "Within Limit"}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </motion.div>
  )
}
