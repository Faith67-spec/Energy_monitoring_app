"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"
import type { User, UserRole } from "@/types"

// Mock users for demonstration
const mockUsers = [
  {
    id: "1",
    email: "warden@kpr.edu",
    password: "password123",
    name: "Dr. Rajesh Kumar",
    role: "warden" as UserRole,
  },
  {
    id: "2",
    email: "maintenance@kpr.edu",
    password: "password123",
    name: "Eng. Suresh Patel",
    role: "maintenance" as UserRole,
  },
  {
    id: "3",
    email: "student@kpr.edu",
    password: "password123",
    name: "Priya Sharma",
    role: "student" as UserRole,
    hostel: "Ganga",
    floor: "2nd",
    room: 15,
  },
  {
    id: "4",
    email: "admin@kpr.edu",
    password: "admin123",
    name: "Admin User",
    role: "warden" as UserRole,
  },
  {
    id: "5",
    email: "tech@kpr.edu",
    password: "tech123",
    name: "Tech Support",
    role: "maintenance" as UserRole,
  },
]

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, name: string, role: UserRole) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const { toast } = useToast()

  // Check for stored user on initial load
  useEffect(() => {
    const storedUser = localStorage.getItem("energy-app-user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  // Mock login function
  const login = async (email: string, password: string) => {
    setIsLoading(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const foundUser = mockUsers.find((u) => u.email === email && u.password === password)

    if (foundUser) {
      // Remove password before storing
      const { password: _, ...userWithoutPassword } = foundUser
      const userToStore = userWithoutPassword as User

      setUser(userToStore)
      localStorage.setItem("energy-app-user", JSON.stringify(userToStore))

      toast({
        title: "Login successful",
        description: `Welcome back, ${userToStore.name}!`,
      })

      setIsLoading(false)
      return true
    }

    toast({
      title: "Login failed",
      description: "Invalid email or password",
      variant: "destructive",
    })

    setIsLoading(false)
    return false
  }

  // Mock register function
  const register = async (email: string, password: string, name: string, role: UserRole) => {
    setIsLoading(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Check if user already exists
    const userExists = mockUsers.some((u) => u.email === email)

    if (userExists) {
      toast({
        title: "Registration failed",
        description: "Email already in use",
        variant: "destructive",
      })

      setIsLoading(false)
      return false
    }

    // In a real app, we would create a new user in the database
    // For this mock, we'll just pretend it worked

    const newUser: User = {
      id: `${mockUsers.length + 1}`,
      email,
      name,
      role,
      ...(role === "student" && {
        hostel: "Ganga",
        floor: "2nd",
        room: Math.floor(Math.random() * 25) + 1,
      }),
    }

    setUser(newUser)
    localStorage.setItem("energy-app-user", JSON.stringify(newUser))

    toast({
      title: "Registration successful",
      description: "Your account has been created",
    })

    setIsLoading(false)
    return true
  }

  // Logout function
  const logout = () => {
    setUser(null)
    localStorage.removeItem("energy-app-user")
    router.push("/login")

    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    })
  }

  return <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
