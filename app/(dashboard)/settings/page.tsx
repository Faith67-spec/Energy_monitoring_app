"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"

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

export default function SettingsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [theme, setTheme] = useState("system")
  const [thresholdValue, setThresholdValue] = useState("8.5")
  const [isAdmin] = useState(user?.role === "warden" || user?.role === "maintenance")

  const handleSaveNotifications = () => {
    toast({
      title: "Notification settings saved",
      description: "Your notification preferences have been updated.",
    })
  }

  const handleSaveAppearance = () => {
    toast({
      title: "Appearance settings saved",
      description: "Your appearance preferences have been updated.",
    })
  }

  const handleSaveThreshold = () => {
    toast({
      title: "Threshold settings saved",
      description: `Energy threshold has been set to ${thresholdValue} kWh.`,
    })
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
        <motion.div variants={itemVariants}>
          <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
          <p className="text-muted-foreground">Manage your account settings and preferences.</p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Tabs defaultValue="notifications" className="space-y-4">
            <TabsList>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="appearance">Appearance</TabsTrigger>
              {isAdmin && <TabsTrigger value="thresholds">Thresholds</TabsTrigger>}
              {isAdmin && <TabsTrigger value="system">System</TabsTrigger>}
            </TabsList>

            <TabsContent value="notifications" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>Configure how you want to receive notifications.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="email-notifications" className="flex flex-col space-y-1">
                      <span>Email Notifications</span>
                      <span className="font-normal text-xs text-muted-foreground">Receive notifications via email</span>
                    </Label>
                    <Switch
                      id="email-notifications"
                      checked={emailNotifications}
                      onCheckedChange={setEmailNotifications}
                    />
                  </div>

                  <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="push-notifications" className="flex flex-col space-y-1">
                      <span>Push Notifications</span>
                      <span className="font-normal text-xs text-muted-foreground">
                        Receive notifications in the browser
                      </span>
                    </Label>
                    <Switch
                      id="push-notifications"
                      checked={pushNotifications}
                      onCheckedChange={setPushNotifications}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveNotifications}>Save Notification Settings</Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="appearance" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Appearance Settings</CardTitle>
                  <CardDescription>Customize the appearance of the application.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="theme">Theme</Label>
                    <Select value={theme} onValueChange={setTheme}>
                      <SelectTrigger id="theme">
                        <SelectValue placeholder="Select theme" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveAppearance}>Save Appearance Settings</Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {isAdmin && (
              <TabsContent value="thresholds" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Energy Threshold Settings</CardTitle>
                    <CardDescription>Configure energy consumption thresholds.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="default-threshold">Default Threshold (kWh)</Label>
                      <Input
                        id="default-threshold"
                        type="number"
                        step="0.1"
                        value={thresholdValue}
                        onChange={(e) => setThresholdValue(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        This threshold will be applied to all rooms without a custom threshold.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={handleSaveThreshold}>Save Threshold Settings</Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            )}

            {isAdmin && (
              <TabsContent value="system" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>System Settings</CardTitle>
                    <CardDescription>Configure system-wide settings.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="data-retention">Data Retention Period (days)</Label>
                      <Input id="data-retention" type="number" defaultValue="90" />
                      <p className="text-xs text-muted-foreground">
                        Historical data will be retained for this many days.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="measurement-interval">Measurement Interval (minutes)</Label>
                      <Input id="measurement-interval" type="number" defaultValue="15" />
                      <p className="text-xs text-muted-foreground">Energy readings will be taken at this interval.</p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      onClick={() =>
                        toast({
                          title: "System settings saved",
                          description: "Your system settings have been updated.",
                        })
                      }
                    >
                      Save System Settings
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </motion.div>
      </motion.div>
    </div>
  )
}
