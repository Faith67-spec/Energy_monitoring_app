"use client"

import { Header } from "@/components/header"
import { Leaderboard } from "@/components/leaderboard"
import { currentUser } from "@/lib/mock-data"

export default function LeaderboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header user={currentUser} />
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Energy Leaderboard</h2>
        </div>

        <Leaderboard />
      </div>
    </div>
  )
}
