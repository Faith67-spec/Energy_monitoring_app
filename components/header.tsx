"use client"

import { useAuth } from "@/contexts/auth-context"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"
import { ModeToggle } from "@/components/mode-toggle"
import { AlertsIndicator } from "@/components/alerts-indicator"
import { LoadingScreen } from "@/components/loading-screen"

export function Header() {
  const { user, isLoading } = useAuth()

  if (isLoading || !user) {
    return <LoadingScreen />
  }

  const isAdmin = user.role === "warden" || user.role === "maintenance"

  return (
    <div className="border-b">
      <div className="flex h-16 items-center px-4">
        <div className="flex items-center gap-2">
          <div className="bg-energy-gradient p-1.5 rounded-md">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-white"
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold">Smart Energy</h1>
        </div>
        <div className="ml-auto flex items-center space-x-4">
          <MainNav userRole={user.role} />
          {isAdmin && <AlertsIndicator />}
          <ModeToggle />
          <UserNav user={user} />
        </div>
      </div>
    </div>
  )
}
