"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { LoadingScreen } from "@/components/loading-screen"

export default function DashboardRouter() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && user) {
      // Redirect based on user role
      switch (user.role) {
        case "warden":
          router.push("/warden-dashboard")
          break
        case "maintenance":
          router.push("/maintenance-dashboard")
          break
        case "student":
          router.push("/student-dashboard")
          break
        default:
          router.push("/student-dashboard")
      }
    }
  }, [user, isLoading, router])

  return <LoadingScreen />
}
