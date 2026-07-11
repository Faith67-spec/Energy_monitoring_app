import type { Alert, EnergyData, Hostel, LeaderboardEntry, RoomData, User } from "@/types"

// Mock current user
export const currentUser: User = {
  id: "user1",
  name: "John Doe",
  email: "john.doe@example.com",
  role: "warden",
}

// Mock hostels
export const hostels: Hostel[] = ["Ganga", "Yamuna", "Kaveri", "Cholan", "Pandian", "Pallavan"]

// Mock floors
export const floors = ["Ground", "1st", "2nd", "3rd", "4th", "5th"]

// Generate room numbers (1-25)
export const roomNumbers = Array.from({ length: 25 }, (_, i) => i + 1)

// Generate random energy consumption
const generateRandomConsumption = () => {
  return Number.parseFloat((Math.random() * 10 + 1).toFixed(2))
}

// Generate random threshold
const generateRandomThreshold = () => {
  return Number.parseFloat((Math.random() * 5 + 8).toFixed(2))
}

// Generate mock room data
export const generateRoomData = (): RoomData[] => {
  const rooms: RoomData[] = []

  hostels.forEach((hostel) => {
    floors.forEach((floor) => {
      roomNumbers.forEach((roomNumber) => {
        const currentConsumption = generateRandomConsumption()
        const threshold = generateRandomThreshold()

        rooms.push({
          id: `${hostel}-${floor}-${roomNumber}`,
          hostel,
          floor,
          roomNumber,
          currentConsumption,
          dailyAverage: Number.parseFloat((currentConsumption * 0.8).toFixed(2)),
          monthlyTotal: Number.parseFloat((currentConsumption * 30 * 0.9).toFixed(2)),
          threshold,
          exceedsThreshold: currentConsumption > threshold,
        })
      })
    })
  })

  return rooms
}

// Generate mock energy data for charts
export const generateEnergyData = (days = 30): EnergyData[] => {
  const data: EnergyData[] = []
  const endDate = new Date()

  for (let i = 0; i < days; i++) {
    const date = new Date()
    date.setDate(endDate.getDate() - (days - i - 1))

    hostels.forEach((hostel) => {
      floors.forEach((floor) => {
        roomNumbers.forEach((room) => {
          const consumption = generateRandomConsumption()
          const threshold = generateRandomThreshold()

          data.push({
            id: `${hostel}-${floor}-${room}-${date.toISOString()}`,
            hostel,
            floor,
            room,
            timestamp: date.toISOString(),
            consumption,
            threshold,
            exceedsThreshold: consumption > threshold,
          })
        })
      })
    })
  }

  return data
}

// Generate leaderboard data
export const generateLeaderboard = (): LeaderboardEntry[] => {
  const rooms = generateRoomData()

  // Sort by consumption (highest first) and take top 10
  return rooms
    .sort((a, b) => b.currentConsumption - a.currentConsumption)
    .slice(0, 10)
    .map((room) => ({
      id: room.id,
      hostel: room.hostel,
      floor: room.floor,
      room: room.roomNumber,
      consumption: room.currentConsumption,
      occupant: room.occupant?.name,
    }))
}

// Generate alerts
export const generateAlerts = (): Alert[] => {
  const rooms = generateRoomData()
  const alerts: Alert[] = []

  rooms
    .filter((room) => room.exceedsThreshold)
    .forEach((room) => {
      alerts.push({
        id: `alert-${room.id}`,
        hostel: room.hostel,
        floor: room.floor,
        room: room.roomNumber,
        timestamp: new Date().toISOString(),
        consumption: room.currentConsumption,
        threshold: room.threshold,
        read: Math.random() > 0.5,
      })
    })

  return alerts
}

// Generate predictions
export const generatePredictions = (days = 7) => {
  const predictions = []
  const startDate = new Date()

  for (let i = 0; i < days; i++) {
    const date = new Date()
    date.setDate(startDate.getDate() + i)

    predictions.push({
      date: date.toISOString().split("T")[0],
      predicted: Number.parseFloat((Math.random() * 8 + 2).toFixed(2)),
      actual: i === 0 ? Number.parseFloat((Math.random() * 8 + 2).toFixed(2)) : undefined,
    })
  }

  return predictions
}
