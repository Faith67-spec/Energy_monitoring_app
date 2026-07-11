"use client"

import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Lightbulb, Zap, Thermometer, Clock, Monitor, Fan, Droplet, Sun } from "lucide-react"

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

// Energy tips data
const energyTips = [
  {
    title: "Lighting",
    icon: Lightbulb,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    tips: [
      "Switch to LED bulbs which use 75% less energy than incandescent lighting.",
      "Turn off lights when you leave the room, even for a short period.",
      "Use natural light whenever possible during the day.",
      "Use task lighting instead of lighting the entire room.",
    ],
  },
  {
    title: "Electronics",
    icon: Zap,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    tips: [
      "Unplug chargers when not in use as they consume power even when not charging.",
      "Use power strips to completely turn off electronics when not in use.",
      "Enable power-saving modes on all your devices.",
      "Reduce screen brightness on your devices to save energy.",
    ],
  },
  {
    title: "Air Conditioning",
    icon: Thermometer,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    tips: [
      "Set your AC to 24°C (75°F) for optimal energy efficiency.",
      "Clean AC filters regularly to improve efficiency.",
      "Use fans instead of AC when possible.",
      "Close windows and doors when AC is running to prevent cool air from escaping.",
    ],
  },
  {
    title: "Time Management",
    icon: Clock,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    tips: [
      "Schedule energy-intensive activities during off-peak hours.",
      "Use timers to automatically turn off devices after a certain period.",
      "Coordinate with roommates to avoid running multiple high-energy devices simultaneously.",
      "Plan your day to maximize natural light usage.",
    ],
  },
  {
    title: "Computers",
    icon: Monitor,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
    tips: [
      "Set your computer to sleep mode when not in use for short periods.",
      "Shut down your computer completely when not in use for extended periods.",
      "Use a laptop instead of a desktop when possible, as laptops use less energy.",
      "Adjust your computer's power settings to optimize energy usage.",
    ],
  },
  {
    title: "Fans",
    icon: Fan,
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
    tips: [
      "Use ceiling fans to circulate air and reduce the need for air conditioning.",
      "Set fans to rotate counterclockwise in summer to create a cooling effect.",
      "Turn off fans when leaving the room as they cool people, not rooms.",
      "Clean fan blades regularly to ensure efficient operation.",
    ],
  },
  {
    title: "Water Usage",
    icon: Droplet,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    tips: [
      "Take shorter showers to reduce hot water usage.",
      "Fix leaky faucets promptly to prevent water waste.",
      "Use cold water for laundry when possible.",
      "Turn off the tap while brushing teeth or shaving.",
    ],
  },
  {
    title: "Natural Resources",
    icon: Sun,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    tips: [
      "Open curtains during the day to use natural light and heat.",
      "Close curtains at night to retain heat in winter.",
      "Use light-colored curtains in summer to reflect heat.",
      "Position your desk near windows to maximize natural light for studying.",
    ],
  },
]

export default function EnergyTipsPage() {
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
          <h2 className="text-3xl font-bold tracking-tight">Energy Saving Tips</h2>
          <p className="text-muted-foreground">Learn how to reduce your energy consumption and save resources.</p>
        </motion.div>

        <motion.div className="grid gap-6 md:grid-cols-2" variants={itemVariants}>
          {energyTips.map((category, index) => (
            <motion.div key={category.title} variants={itemVariants}>
              <Card>
                <CardHeader className={`flex flex-row items-center gap-4 ${category.bgColor} rounded-t-lg`}>
                  <category.icon className={`h-8 w-8 ${category.color}`} />
                  <div>
                    <CardTitle>{category.title}</CardTitle>
                    <CardDescription>Energy saving tips for {category.title.toLowerCase()}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <ul className="space-y-2">
                    {category.tips.map((tip, tipIndex) => (
                      <li key={tipIndex} className="flex items-start gap-2">
                        <span className={`mt-1 flex h-2 w-2 rounded-full ${category.color}`} />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle>Personalized Recommendations</CardTitle>
              <CardDescription>Based on your energy consumption patterns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p>
                  Based on your recent energy usage, we've identified the following areas where you can make the biggest
                  impact:
                </p>
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">1. Air Conditioning Usage</h3>
                  <p className="text-muted-foreground">
                    Your AC usage accounts for approximately 40% of your total energy consumption. Try setting your AC
                    to 24°C instead of 22°C to save up to 10% on cooling costs.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">2. Standby Power</h3>
                  <p className="text-muted-foreground">
                    We've detected consistent power usage during nighttime hours, suggesting devices on standby mode.
                    Using power strips to completely turn off electronics could save you up to 15% on your energy
                    consumption.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">3. Lighting Optimization</h3>
                  <p className="text-muted-foreground">
                    Your lighting usage peaks during daylight hours. Try utilizing natural light more effectively by
                    keeping curtains open during the day.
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
