"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { useToast } from "@/components/ui/use-toast"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { generateRoomData } from "@/lib/mock-data"
import { formatEnergy } from "@/lib/utils"
import { TrendingDown, Award, Trophy, Target } from "lucide-react"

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

export default function ReductionGoalsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [currentConsumption, setCurrentConsumption] = useState(0)
  const [averageConsumption, setAverageConsumption] = useState(0)
  const [goalPercentage, setGoalPercentage] = useState(10)
  const [goalConsumption, setGoalConsumption] = useState(0)
  const [progressPercentage, setProgressPercentage] = useState(0)
  const [projectedData, setProjectedData] = useState<any[]>([])

  useEffect(() => {
    if (user?.hostel && user?.floor && user?.room) {
      setIsLoading(true)

      // Simulate API call delay
      setTimeout(() => {
        // Get room data
        const allRoomData = generateRoomData()
        const userRoom = allRoomData.find(
          (room) => room.hostel === user.hostel && room.floor === user.floor && room.roomNumber === user.room,
        )

        if (userRoom) {
          setCurrentConsumption(userRoom.currentConsumption)
          setAverageConsumption(userRoom.dailyAverage)

          // Calculate initial goal (10% reduction)
          const initialGoal = userRoom.currentConsumption * 0.9
          setGoalConsumption(initialGoal)

          // Calculate progress
          const reduction = userRoom.currentConsumption - userRoom.dailyAverage
          const targetReduction = userRoom.currentConsumption - initialGoal
          const progress = targetReduction > 0 ? (reduction / targetReduction) * 100 : 0
          setProgressPercentage(Math.max(0, Math.min(100, progress)))

          // Generate projected data
          generateProjectedData(userRoom.currentConsumption, initialGoal)
        }

        setIsLoading(false)
      }, 1000)
    }
  }, [user])

  useEffect(() => {
    // Update goal consumption when percentage changes
    setGoalConsumption(currentConsumption * (1 - goalPercentage / 100))

    // Update progress percentage
    const reduction = currentConsumption - averageConsumption
    const targetReduction = currentConsumption - goalConsumption
    const progress = targetReduction > 0 ? (reduction / targetReduction) * 100 : 0
    setProgressPercentage(Math.max(0, Math.min(100, progress)))

    // Update projected data
    generateProjectedData(currentConsumption, goalConsumption)
  }, [goalPercentage, currentConsumption, averageConsumption])

  const generateProjectedData = (current: number, goal: number) => {
    const data = []
    const now = new Date()
    const days = 30 // Project for 30 days

    // Calculate daily reduction needed
    const totalReduction = current - goal
    const dailyReduction = totalReduction / days

    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() + i * 24 * 60 * 60 * 1000)
      const projected = current - dailyReduction * i

      data.push({
        date: date.toISOString().split("T")[0],
        current: current,
        goal: goal,
        projected: projected,
      })
    }

    setProjectedData(data)
  }

  const handleSaveGoal = () => {
    toast({
      title: "Goal Saved",
      description: `Your reduction goal of ${goalPercentage}% has been saved.`,
    })
  }

  // Format date for chart display
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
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
          <h2 className="text-3xl font-bold tracking-tight">Energy Reduction Goals</h2>
          <p className="text-muted-foreground">Set and track your energy consumption reduction goals.</p>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-2">
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <CardTitle>Set Your Goal</CardTitle>
                <CardDescription>Define how much you want to reduce your energy consumption.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label htmlFor="goal-percentage">Reduction Goal (%)</Label>
                        <span className="text-sm font-medium">{goalPercentage}%</span>
                      </div>
                      <Slider
                        id="goal-percentage"
                        min={5}
                        max={30}
                        step={1}
                        value={[goalPercentage]}
                        onValueChange={(value) => setGoalPercentage(value[0])}
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>5%</span>
                        <span>30%</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Current Consumption</Label>
                      <div className="text-2xl font-bold">{formatEnergy(currentConsumption)}</div>
                      <p className="text-sm text-muted-foreground">Your current daily energy consumption.</p>
                    </div>

                    <div className="space-y-2">
                      <Label>Target Consumption</Label>
                      <div className="text-2xl font-bold text-green-500">{formatEnergy(goalConsumption)}</div>
                      <p className="text-sm text-muted-foreground">Your target daily energy consumption.</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label>Progress</Label>
                        <span className="text-sm font-medium">{Math.round(progressPercentage)}%</span>
                      </div>
                      <Progress value={progressPercentage} className="h-2" />
                      <p className="text-sm text-muted-foreground">
                        {progressPercentage >= 100
                          ? "Congratulations! You've reached your goal."
                          : `You need to reduce your consumption by ${formatEnergy(currentConsumption - goalConsumption)} to reach your goal.`}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveGoal} disabled={isLoading}>
                  Save Goal
                </Button>
              </CardFooter>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader>
                <CardTitle>Projected Savings</CardTitle>
                <CardDescription>See how your consumption will decrease over time.</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                  </div>
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={projectedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={formatDate} />
                        <YAxis label={{ value: "kWh", angle: -90, position: "insideLeft" }} />
                        <Tooltip
                          formatter={(value: number) => [`${value.toFixed(2)} kWh`, ""]}
                          labelFormatter={(label) => formatDate(label)}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="current"
                          name="Current Consumption"
                          stroke="#EC4899"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                        />
                        <Line
                          type="monotone"
                          dataKey="goal"
                          name="Goal Consumption"
                          stroke="#10B981"
                          strokeWidth={2}
                          strokeDasharray="5 5"
                        />
                        <Line
                          type="monotone"
                          dataKey="projected"
                          name="Projected Consumption"
                          stroke="#3B82F6"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div variants={itemVariants}>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <TrendingDown className="h-8 w-8 text-green-500" />
                <CardTitle>Potential Savings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? (
                    <div className="h-8 w-24 animate-pulse rounded-md bg-muted"></div>
                  ) : (
                    formatEnergy((currentConsumption - goalConsumption) * 30)
                  )}
                </div>
                <p className="text-sm text-muted-foreground">Monthly energy savings if goal is met.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <Award className="h-8 w-8 text-amber-500" />
                <CardTitle>Environmental Impact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? (
                    <div className="h-8 w-24 animate-pulse rounded-md bg-muted"></div>
                  ) : (
                    `${((currentConsumption - goalConsumption) * 30 * 0.85).toFixed(2)} kg`
                  )}
                </div>
                <p className="text-sm text-muted-foreground">CO₂ emissions reduction per month.</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <Trophy className="h-8 w-8 text-purple-500" />
                <CardTitle>Leaderboard Position</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? (
                    <div className="h-8 w-24 animate-pulse rounded-md bg-muted"></div>
                  ) : (
                    `Top ${Math.floor(Math.random() * 20) + 10}%`
                  )}
                </div>
                <p className="text-sm text-muted-foreground">Your ranking among all hostel residents.</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle>Tips to Reach Your Goal</CardTitle>
              <CardDescription>
                Personalized recommendations to help you reduce your energy consumption.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-lg border p-4">
                  <h3 className="text-lg font-medium mb-2 flex items-center gap-2">
                    <Target className="h-5 w-5 text-green-500" />
                    <span>Adjust Your AC Temperature</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Setting your AC to 24°C instead of 22°C can reduce your energy consumption by up to 10%. This simple
                    change can help you achieve a significant portion of your goal.
                  </p>
                </div>

                <div className="rounded-lg border p-4">
                  <h3 className="text-lg font-medium mb-2 flex items-center gap-2">
                    <Target className="h-5 w-5 text-green-500" />
                    <span>Unplug Devices When Not in Use</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Many devices consume power even when turned off. Unplugging chargers, laptops, and other electronics
                    when not in use can reduce your standby power consumption by up to 10%.
                  </p>
                </div>

                <div className="rounded-lg border p-4">
                  <h3 className="text-lg font-medium mb-2 flex items-center gap-2">
                    <Target className="h-5 w-5 text-green-500" />
                    <span>Use Natural Light</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Based on your usage patterns, you could reduce lighting usage during daylight hours. Keep curtains
                    open and position your desk near windows to maximize natural light.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  )
}
