"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { generateAlerts } from "@/lib/mock-data"
import { currentUser } from "@/lib/mock-data"
import type { Alert } from "@/types"
import { formatDate, formatEnergy, formatTime } from "@/lib/utils"

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])

  useEffect(() => {
    // In a real app, this would be a fetch from an API
    setAlerts(generateAlerts())
  }, [])

  const markAsRead = (id: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, read: true } : alert
    ))
  }

  const markAllAsRead = () => {
    setAlerts(alerts.map(alert => ({ ...alert, read: true })))
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={currentUser} />
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Alert Management</h2>
          <Button onClick={markAllAsRead} variant="outline">
            Mark All as Read
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Energy Consumption Alerts</CardTitle>
            <CardDescription>
              Rooms exceeding their energy consumption thresholds
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Hostel</TableHead>
                  <TableHead>Floor</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Consumption</TableHead>
                  <TableHead>Threshold</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alerts.map((alert) => (
                  <TableRow key={alert.id} className={!alert.read ? "bg-muted/50" : ""}>
                    <TableCell>
                      <Badge variant={alert.read ? "outline" : "default"}>
                        {alert.read ? "Read" : "New"}
                      </Badge>
                    </TableCell>
                    <TableCell>{alert.hostel}</TableCell>
                    <TableCell>{alert.floor}</TableCell>
                    <TableCell>{alert.room}</TableCell>
                    <TableCell>{formatEnergy(alert.consumption)}</TableCell>
                    <TableCell>{formatEnergy(alert.threshold)}</TableCell>
                    <TableCell>{formatTime(alert.timestamp)}</TableCell>
                    <TableCell>{formatDate(alert.timestamp)}</TableCell>
                    <TableCell>
                      {!alert.read && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => markAsRead(alert.id)}
                        >
                          Mark as Read
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {alerts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-4">
                      No alerts at this time
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
