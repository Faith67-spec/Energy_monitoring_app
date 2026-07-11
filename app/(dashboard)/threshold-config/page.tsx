"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/use-toast"
import { HostelSelector } from "@/components/hostel-selector"
import { hostels, floors, generateRoomData } from "@/lib/mock-data"
import type { Floor, Hostel, RoomData } from "@/types"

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

export default function ThresholdConfigPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [rooms, setRooms] = useState<RoomData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selection, setSelection] = useState<{
    hostel: Hostel | null
    floor: Floor | null
    room: number | null
  }>({
    hostel: null,
    floor: null,
    room: null,
  })
  const [defaultThreshold, setDefaultThreshold] = useState("8.5")
  const [bulkThreshold, setBulkThreshold] = useState("8.5")
  const [selectedHostel, setSelectedHostel] = useState<Hostel | "">("")
  const [selectedFloor, setSelectedFloor] = useState<Floor | "">("")

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const allRooms = generateRoomData()
      setRooms(allRooms)
      setIsLoading(false)
    }, 1000)
  }, [])

  const filteredRooms = rooms.filter((room) => {
    if (selection.hostel && room.hostel !== selection.hostel) return false
    if (selection.floor && room.floor !== selection.floor) return false
    if (selection.room && room.roomNumber !== selection.room) return false
    return true
  })

  const handleSaveDefaultThreshold = () => {
    toast({
      title: "Default threshold updated",
      description: `Default threshold has been set to ${defaultThreshold} kWh.`,
    })
  }

  const handleApplyBulkThreshold = () => {
    if (!selectedHostel && !selectedFloor) {
      toast({
        title: "Selection required",
        description: "Please select at least a hostel or floor to apply bulk threshold.",
        variant: "destructive",
      })
      return
    }

    // Update thresholds for selected rooms
    const updatedRooms = rooms.map((room) => {
      if ((!selectedHostel || room.hostel === selectedHostel) && (!selectedFloor || room.floor === selectedFloor)) {
        return {
          ...room,
          threshold: Number.parseFloat(bulkThreshold),
        }
      }
      return room
    })

    setRooms(updatedRooms)

    toast({
      title: "Bulk threshold applied",
      description: `Threshold of ${bulkThreshold} kWh has been applied to the selected rooms.`,
    })
  }

  const handleUpdateRoomThreshold = (roomId: string, newThreshold: string) => {
    const updatedRooms = rooms.map((room) => {
      if (room.id === roomId) {
        return {
          ...room,
          threshold: Number.parseFloat(newThreshold),
        }
      }
      return room
    })

    setRooms(updatedRooms)

    toast({
      title: "Room threshold updated",
      description: `Threshold has been updated for the selected room.`,
    })
  }

  // Check if user is authorized
  if (user?.role !== "warden" && user?.role !== "maintenance") {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Access Denied</CardTitle>
              <CardDescription>You don't have permission to access this page.</CardDescription>
            </CardHeader>
            <CardContent>
              <p>This page is only accessible to wardens and maintenance staff.</p>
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
          <h2 className="text-3xl font-bold tracking-tight">Threshold Configuration</h2>
          <p className="text-muted-foreground">Configure energy consumption thresholds for rooms.</p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Tabs defaultValue="default" className="space-y-4">
            <TabsList>
              <TabsTrigger value="default">Default Threshold</TabsTrigger>
              <TabsTrigger value="bulk">Bulk Update</TabsTrigger>
              <TabsTrigger value="individual">Individual Rooms</TabsTrigger>
            </TabsList>

            <TabsContent value="default" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Default Threshold</CardTitle>
                  <CardDescription>Set the default energy consumption threshold for all rooms.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2 max-w-md">
                    <Label htmlFor="default-threshold">Default Threshold (kWh)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="default-threshold"
                        type="number"
                        step="0.1"
                        value={defaultThreshold}
                        onChange={(e) => setDefaultThreshold(e.target.value)}
                      />
                      <Button onClick={handleSaveDefaultThreshold}>Save</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      This threshold will be applied to all rooms without a custom threshold.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bulk" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Bulk Threshold Update</CardTitle>
                  <CardDescription>Update thresholds for multiple rooms at once.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="bulk-hostel">Hostel (Optional)</Label>
                      <Select value={selectedHostel} onValueChange={setSelectedHostel}>
                        <SelectTrigger id="bulk-hostel">
                          <SelectValue placeholder="Select hostel" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Hostels</SelectItem>
                          {hostels.map((hostel) => (
                            <SelectItem key={hostel} value={hostel}>
                              {hostel}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bulk-floor">Floor (Optional)</Label>
                      <Select value={selectedFloor} onValueChange={setSelectedFloor}>
                        <SelectTrigger id="bulk-floor">
                          <SelectValue placeholder="Select floor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Floors</SelectItem>
                          {floors.map((floor) => (
                            <SelectItem key={floor} value={floor}>
                              {floor} Floor
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bulk-threshold">Threshold (kWh)</Label>
                      <Input
                        id="bulk-threshold"
                        type="number"
                        step="0.1"
                        value={bulkThreshold}
                        onChange={(e) => setBulkThreshold(e.target.value)}
                      />
                    </div>
                  </div>

                  <Button onClick={handleApplyBulkThreshold}>Apply Threshold</Button>

                  <p className="text-sm text-muted-foreground">
                    This will update the threshold for all rooms matching the selected criteria.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="individual" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <CardTitle>Individual Room Thresholds</CardTitle>
                      <CardDescription>Configure thresholds for individual rooms.</CardDescription>
                    </div>
                    <HostelSelector onSelectionChange={setSelection} />
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center py-8">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Hostel</TableHead>
                          <TableHead>Floor</TableHead>
                          <TableHead>Room</TableHead>
                          <TableHead>Current Consumption</TableHead>
                          <TableHead>Threshold</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredRooms.length > 0 ? (
                          filteredRooms.map((room) => (
                            <TableRow key={room.id}>
                              <TableCell>{room.hostel}</TableCell>
                              <TableCell>{room.floor}</TableCell>
                              <TableCell>{room.roomNumber}</TableCell>
                              <TableCell>{room.currentConsumption.toFixed(2)} kWh</TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  step="0.1"
                                  value={room.threshold}
                                  onChange={(e) => handleUpdateRoomThreshold(room.id, e.target.value)}
                                  className="w-24"
                                />
                              </TableCell>
                              <TableCell>
                                {room.currentConsumption > room.threshold ? (
                                  <span className="text-red-500 font-medium">Over Limit</span>
                                ) : room.currentConsumption > room.threshold * 0.8 ? (
                                  <span className="text-amber-500 font-medium">Warning</span>
                                ) : (
                                  <span className="text-green-500 font-medium">Good</span>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateRoomThreshold(room.id, room.threshold.toString())}
                                >
                                  Save
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-4">
                              No rooms found. Please adjust your selection.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </div>
  )
}
