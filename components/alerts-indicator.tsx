"use client"

import { useEffect, useState } from "react"
import { Bell } from "lucide-react"
import { generateAlerts } from "@/lib/mock-data"
import type { Alert } from "@/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatDate, formatTime } from "@/lib/utils"

export function AlertsIndicator() {
  const [alerts, setAlerts] = useState<Alert[]>([])

  useEffect(() => {
    // In a real app, this would be a fetch from an API
    setAlerts(generateAlerts())
  }, [])

  const unreadCount = alerts.filter((alert) => !alert.read).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-[1.2rem] w-[1.2rem]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
              {unreadCount}
            </span>
          )}
          <span className="sr-only">View alerts</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Alerts</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="max-h-[300px] overflow-y-auto">
          {alerts.length > 0 ? (
            <DropdownMenuGroup>
              {alerts.map((alert) => (
                <DropdownMenuItem key={alert.id} className={!alert.read ? "bg-muted/50" : ""}>
                  <div className="flex flex-col space-y-1 w-full">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-medium">
                        {alert.hostel} - {alert.floor} Floor - Room {alert.room}
                      </p>
                      <span className="text-xs text-muted-foreground">{formatTime(alert.timestamp)}</span>
                    </div>
                    <p className="text-xs text-red-500">
                      Consumption: {alert.consumption.toFixed(2)} kWh (Threshold: {alert.threshold.toFixed(2)} kWh)
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(alert.timestamp)}</p>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          ) : (
            <div className="py-4 text-center text-sm text-muted-foreground">No alerts at this time</div>
          )}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="justify-center">View all alerts</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
