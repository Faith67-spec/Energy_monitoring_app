"use client"

import { useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { LoadingScreen } from "@/components/loading-screen"

export default function Home() {
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        window.location.href = "/dashboard"
      } else {
        window.location.href = "/login"
      }
    }
  }, [user, isLoading])

  return <LoadingScreen />
}
