"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { PlusCircle, Search, CheckCircle } from "lucide-react"
import { hostels, floors } from "@/lib/mock-data"
import type { Hostel, Floor } from "@/types"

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

// Task type
interface MaintenanceTask {
  id: string
  title: string
  description: string
  hostel: Hostel
  floor: Floor
  room: number
  status: "pending" | "in-progress" | "completed"
  priority: "low" | "medium" | "high"
  createdAt: string
  assignedTo?: string
}

// Mock tasks
const mockTasks: MaintenanceTask[] = [
  {
    id: "1",
    title: "Fix energy meter",
    description: "Energy meter showing incorrect readings. Needs calibration or replacement.",
    hostel: "Ganga",
    floor: "2nd",
    room: 15,
    status: "pending",
    priority: "high",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "2",
    title: "Replace faulty wiring",
    description: "Wiring in the room is causing fluctuations in energy readings.",
    hostel: "Yamuna",
    floor: "1st",
    room: 5,
    status: "in-progress",
    priority: "medium",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    assignedTo: "Mike Maintenance",
  },
  {
    id: "3",
    title: "Install new energy-efficient lights",
    description: "Replace old lights with energy-efficient LED lights.",
    hostel: "Kaveri",
    floor: "3rd",
    room: 22,
    status: "completed",
    priority: "low",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    assignedTo: "Mike Maintenance",
  },
]

export default function MaintenanceTasksPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [tasks, setTasks] = useState<MaintenanceTask[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // Form states
  const [formTitle, setFormTitle] = useState("")
  const [formDescription, setFormDescription] = useState("")
  const [formHostel, setFormHostel] = useState<Hostel | "">("")
  const [formFloor, setFormFloor] = useState<Floor | "">("")
  const [formRoom, setFormRoom] = useState<number | "">("")
  const [formPriority, setFormPriority] = useState<"low" | "medium" | "high">("medium")

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setTasks(mockTasks)
      setIsLoading(false)
    }, 1000)
  }, [])

  const filteredTasks = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.hostel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.priority.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddTask = () => {
    // Validate form
    if (!formTitle || !formDescription || !formHostel || !formFloor || !formRoom) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    // Create new task
    const newTask: MaintenanceTask = {
      id: `${tasks.length + 1}`,
      title: formTitle,
      description: formDescription,
      hostel: formHostel as Hostel,
      floor: formFloor as Floor,
      room: formRoom as number,
      status: "pending",
      priority: formPriority,
      createdAt: new Date().toISOString(),
    }

    // Add task to list
    setTasks([newTask, ...tasks])

    // Reset form
    resetForm()

    // Close dialog
    setIsAddDialogOpen(false)

    toast({
      title: "Task added",
      description: "The maintenance task has been added successfully.",
    })
  }

  const handleUpdateTaskStatus = (taskId: string, newStatus: "pending" | "in-progress" | "completed") => {
    // Update task status
    const updatedTasks = tasks.map((task) => {
      if (task.id === taskId) {
        return {
          ...task,
          status: newStatus,
          ...(newStatus === "in-progress" && !task.assignedTo ? { assignedTo: user?.name } : {}),
        }
      }
      return task
    })

    setTasks(updatedTasks)

    toast({
      title: "Task updated",
      description: `Task status has been updated to ${newStatus}.`,
    })
  }

  const resetForm = () => {
    setFormTitle("")
    setFormDescription("")
    setFormHostel("")
    setFormFloor("")
    setFormRoom("")
    setFormPriority("medium")
  }

  // Check if user is authorized
  if (user?.role !== "maintenance") {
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
              <p>This page is only accessible to maintenance staff.</p>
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
        <motion.div className="flex items-center justify-between" variants={itemVariants}>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Maintenance Tasks</h2>
            <p className="text-muted-foreground">Manage and track maintenance tasks.</p>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4" />
                <span>Add Task</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle>Add New Maintenance Task</DialogTitle>
                <DialogDescription>Create a new maintenance task. Click save when you're done.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Task Title</Label>
                  <Input
                    id="title"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Fix energy meter"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Describe the maintenance task in detail..."
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="hostel">Hostel</Label>
                    <Select value={formHostel} onValueChange={setFormHostel}>
                      <SelectTrigger id="hostel">
                        <SelectValue placeholder="Select hostel" />
                      </SelectTrigger>
                      <SelectContent>
                        {hostels.map((hostel) => (
                          <SelectItem key={hostel} value={hostel}>
                            {hostel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="floor">Floor</Label>
                    <Select value={formFloor} onValueChange={setFormFloor}>
                      <SelectTrigger id="floor">
                        <SelectValue placeholder="Select floor" />
                      </SelectTrigger>
                      <SelectContent>
                        {floors.map((floor) => (
                          <SelectItem key={floor} value={floor}>
                            {floor} Floor
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="room">Room Number</Label>
                    <Input
                      id="room"
                      type="number"
                      value={formRoom}
                      onChange={(e) => setFormRoom(Number.parseInt(e.target.value) || "")}
                      placeholder="15"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={formPriority}
                      onValueChange={(value) => setFormPriority(value as "low" | "medium" | "high")}
                    >
                      <SelectTrigger id="priority">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddTask}>Save Task</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Tasks</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tasks..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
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
                      <TableHead>Task</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTasks.length > 0 ? (
                      filteredTasks.map((task) => (
                        <TableRow key={task.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{task.title}</div>
                              <div className="text-sm text-muted-foreground line-clamp-1">{task.description}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {task.hostel} - {task.floor} Floor - Room {task.room}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                task.priority === "high"
                                  ? "border-red-500 text-red-500"
                                  : task.priority === "medium"
                                    ? "border-amber-500 text-amber-500"
                                    : "border-green-500 text-green-500"
                              }
                            >
                              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                task.status === "pending"
                                  ? "border-amber-500 text-amber-500"
                                  : task.status === "in-progress"
                                    ? "border-blue-500 text-blue-500"
                                    : "border-green-500 text-green-500"
                              }
                            >
                              {task.status === "pending"
                                ? "Pending"
                                : task.status === "in-progress"
                                  ? "In Progress"
                                  : "Completed"}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(task.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>{task.assignedTo || "-"}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              {task.status === "pending" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateTaskStatus(task.id, "in-progress")}
                                >
                                  Start
                                </Button>
                              )}
                              {task.status === "in-progress" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateTaskStatus(task.id, "completed")}
                                  className="text-green-500"
                                >
                                  <CheckCircle className="mr-1 h-4 w-4" />
                                  Complete
                                </Button>
                              )}
                              {task.status === "completed" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateTaskStatus(task.id, "in-progress")}
                                >
                                  Reopen
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-4">
                          No tasks found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  )
}
