"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BoltIcon, HomeIcon, LightbulbIcon, BellIcon, TrophyIcon, SettingsIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import type { UserRole } from "@/types"

interface MainNavProps {
  userRole: UserRole
}

export function MainNav({ userRole }: MainNavProps) {
  const pathname = usePathname()

  const isAdmin = userRole === "warden" || userRole === "maintenance"

  const routes = [
    {
      href: "/",
      label: "Dashboard",
      icon: HomeIcon,
      active: pathname === "/",
      showFor: ["warden", "maintenance", "student"],
    },
    {
      href: "/monitoring",
      label: "Monitoring",
      icon: BoltIcon,
      active: pathname === "/monitoring",
      showFor: ["warden", "maintenance", "student"],
    },
    {
      href: "/analytics",
      label: "Analytics",
      icon: LightbulbIcon,
      active: pathname === "/analytics",
      showFor: ["warden", "maintenance", "student"],
    },
    {
      href: "/leaderboard",
      label: "Leaderboard",
      icon: TrophyIcon,
      active: pathname === "/leaderboard",
      showFor: ["warden", "maintenance", "student"],
    },
    {
      href: "/alerts",
      label: "Alerts",
      icon: BellIcon,
      active: pathname === "/alerts",
      showFor: ["warden", "maintenance"],
    },
    {
      href: "/settings",
      label: "Settings",
      icon: SettingsIcon,
      active: pathname === "/settings",
      showFor: ["warden", "maintenance"],
    },
  ]

  const filteredRoutes = routes.filter((route) => route.showFor.includes(userRole))

  return (
    <nav className="flex items-center space-x-4 lg:space-x-6">
      {filteredRoutes.map((route) => {
        const Icon = route.icon

        return (
          <Link
            key={route.href}
            href={route.href}
            className={cn(
              "flex items-center text-sm font-medium transition-colors hover:text-primary",
              route.active ? "text-black dark:text-white" : "text-muted-foreground",
            )}
          >
            <Icon className="mr-2 h-4 w-4" />
            {route.label}
          </Link>
        )
      })}
    </nav>
  )
}
