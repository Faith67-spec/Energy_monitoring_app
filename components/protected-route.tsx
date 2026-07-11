"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { LoadingScreen } from "@/components/loading-screen"

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: string[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Skip during initial load
    if (isLoading) return

    // If not logged in and not on auth pages, redirect to login
    if (!user && !pathname.includes("/login") && !pathname.includes("/register")) {
      router.push("/login")
      return
    }

    // If logged in and on auth pages, redirect to dashboard
    if (user && (pathname.includes("/login") || pathname.includes("/register"))) {
      router.push("/dashboard")
      return
    }

    // If role-based access is required, check permissions
    if (user && allowedRoles && !allowedRoles.includes(user.role)) {
      router.push("/dashboard") // Redirect to dashboard if not authorized
    }
  }, [user, isLoading, router, pathname, allowedRoles])

  // Show loading screen while checking auth
  if (isLoading) {
    return <LoadingScreen />
  }

  // For auth pages, we don't need to check if the user is logged in
  if (pathname.includes("/login") || pathname.includes("/register")) {
    return <>{children}</>
  }

  // If not logged in, don't render children (will redirect in useEffect)
  if (!user) {
    return <LoadingScreen />
  }

  // If role-based access is required and user doesn't have permission, don't render
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <LoadingScreen />
  }

  // Otherwise, render the protected content
  return <>{children}</>
}
