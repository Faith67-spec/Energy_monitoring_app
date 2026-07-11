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
import { useToast } from "@/components/ui/use-toast"
import { PlusCircle, Search, Edit, Trash2 } from "lucide-react"
import type { User, UserRole, Hostel, Floor } from "@/types"
import { hostels, floors } from "@/lib/mock-data"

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

// Mock users
const mockUsers: User[] = [
  {
    id: "1",
    name: "John Warden",
    email: "warden@example.com",
    role: "warden",
  },
  {
    id: "2",
    name: "Mike Maintenance",
    email: "maintenance@example.com",
    role: "maintenance",
  },
  {
    id: "3",
    name: "Sarah Student",
    email: "student@example.com",
    role: "student",
    hostel: "Ganga",
    floor: "2nd",
    room: 15,
  },
  {
    id: "4",
    name: "Alex Student",
    email: "alex@example.com",
    role: "student",
    hostel: "Yamuna",
    floor: "1st",
    room: 5,
  },
  {
    id: "5",
    name: "Jamie Student",
    email: "jamie@example.com",
    role: "student",
    hostel: "Kaveri",
    floor: "3rd",
    room: 22,
  },
]

export default function UserManagementPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  // Form states
  const [formName, setFormName] = useState("")
  const [formEmail, setFormEmail] = useState("")
  const [formRole, setFormRole] = useState<UserRole>("student")
  const [formHostel, setFormHostel] = useState<Hostel | "">("")
  const [formFloor, setFormFloor] = useState<Floor | "">("")
  const [formRoom, setFormRoom] = useState<number | "">("")

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setUsers(mockUsers)
      setIsLoading(false)
    }, 1000)
  }, [])

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.hostel && user.hostel.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const handleAddUser = () => {
    // Validate form
    if (!formName || !formEmail || !formRole) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    // For student role, hostel, floor, and room are required
    if (formRole === "student" && (!formHostel || !formFloor || !formRoom)) {
      toast({
        title: "Missing information",
        description: "For students, hostel, floor, and room are required.",
        variant: "destructive",
      })
      return
    }

    // Create new user
    const newUser: User = {
      id: `${users.length + 1}`,
      name: formName,
      email: formEmail,
      role: formRole,
      ...(formRole === "student" && {
        hostel: formHostel as Hostel,
        floor: formFloor as Floor,
        room: formRoom as number,
      }),
    }

    // Add user to list
    setUsers([...users, newUser])

    // Reset form
    resetForm()

    // Close dialog
    setIsAddDialogOpen(false)

    toast({
      title: "User added",
      description: `${formName} has been added successfully.`,
    })
  }

  const handleEditUser = () => {
    if (!selectedUser) return

    // Validate form
    if (!formName || !formEmail || !formRole) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    // For student role, hostel, floor, and room are required
    if (formRole === "student" && (!formHostel || !formFloor || !formRoom)) {
      toast({
        title: "Missing information",
        description: "For students, hostel, floor, and room are required.",
        variant: "destructive",
      })
      return
    }

    // Update user
    const updatedUsers = users.map((user) => {
      if (user.id === selectedUser.id) {
        return {
          ...user,
          name: formName,
          email: formEmail,
          role: formRole,
          ...(formRole === "student"
            ? {
                hostel: formHostel as Hostel,
                floor: formFloor as Floor,
                room: formRoom as number,
              }
            : {
                hostel: undefined,
                floor: undefined,
                room: undefined,
              }),
        }
      }
      return user
    })

    setUsers(updatedUsers)

    // Reset form
    resetForm()

    // Close dialog
    setIsEditDialogOpen(false)

    toast({
      title: "User updated",
      description: `${formName} has been updated successfully.`,
    })
  }

  const handleDeleteUser = (userToDelete: User) => {
    // Filter out the user to delete
    const updatedUsers = users.filter((user) => user.id !== userToDelete.id)

    setUsers(updatedUsers)

    toast({
      title: "User deleted",
      description: `${userToDelete.name} has been deleted successfully.`,
    })
  }

  const resetForm = () => {
    setFormName("")
    setFormEmail("")
    setFormRole("student")
    setFormHostel("")
    setFormFloor("")
    setFormRoom("")
    setSelectedUser(null)
  }

  const openEditDialog = (user: User) => {
    setSelectedUser(user)
    setFormName(user.name)
    setFormEmail(user.email)
    setFormRole(user.role)
    setFormHostel(user.hostel || "")
    setFormFloor(user.floor || "")
    setFormRoom(user.room || "")
    setIsEditDialogOpen(true)
  }

  // Check if user is authorized
  if (user?.role !== "warden") {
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
              <p>This page is only accessible to wardens.</p>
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
            <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
            <p className="text-muted-foreground">Manage users and their access to the system.</p>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4" />
                <span>Add User</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account. Click save when you're done.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="John Doe"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="john.doe@example.com"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={formRole} onValueChange={(value) => setFormRole(value as UserRole)}>
                    <SelectTrigger id="role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="warden">Warden</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formRole === "student" && (
                  <>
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
                  </>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddUser}>Save User</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Users</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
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
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Hostel</TableHead>
                      <TableHead>Floor</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell className="capitalize">{user.role}</TableCell>
                          <TableCell>{user.hostel || "-"}</TableCell>
                          <TableCell>{user.floor || "-"}</TableCell>
                          <TableCell>{user.room || "-"}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => openEditDialog(user)}>
                                <Edit className="h-4 w-4" />
                                <span className="sr-only">Edit</span>
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteUser(user)}>
                                <Trash2 className="h-4 w-4" />
                                <span className="sr-only">Delete</span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-4">
                          No users found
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

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user information. Click save when you're done.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Full Name</Label>
              <Input id="edit-name" value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input id="edit-email" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-role">Role</Label>
              <Select value={formRole} onValueChange={(value) => setFormRole(value as UserRole)}>
                <SelectTrigger id="edit-role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="warden">Warden</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formRole === "student" && (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="edit-hostel">Hostel</Label>
                  <Select value={formHostel} onValueChange={setFormHostel}>
                    <SelectTrigger id="edit-hostel">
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
                  <Label htmlFor="edit-floor">Floor</Label>
                  <Select value={formFloor} onValueChange={setFormFloor}>
                    <SelectTrigger id="edit-floor">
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
                <div className="grid gap-2">
                  <Label htmlFor="edit-room">Room Number</Label>
                  <Input
                    id="edit-room"
                    type="number"
                    value={formRoom}
                    onChange={(e) => setFormRoom(Number.parseInt(e.target.value) || "")}
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditUser}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
