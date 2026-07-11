export type UserRole = "warden" | "maintenance" | "student"

export type Hostel = "Ganga" | "Yamuna" | "Kaveri" | "Cholan" | "Pandian" | "Pallavan"

export type Floor = "Ground" | "1st" | "2nd" | "3rd" | "4th" | "5th"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  hostel?: Hostel
  floor?: Floor
  room?: number
}

export interface EnergyData {
  id: string
  hostel: Hostel
  floor: Floor
  room: number
  timestamp: string
  consumption: number // in kWh
  threshold: number
  exceedsThreshold: boolean
}

export interface RoomData {
  id: string
  hostel: Hostel
  floor: Floor
  roomNumber: number
  currentConsumption: number
  dailyAverage: number
  monthlyTotal: number
  threshold: number
  exceedsThreshold: boolean
  occupant?: User
}

export interface LeaderboardEntry {
  id: string
  hostel: Hostel
  floor: Floor
  room: number
  consumption: number
  occupant?: string
}

export interface Alert {
  id: string
  hostel: Hostel
  floor: Floor
  room: number
  timestamp: string
  consumption: number
  threshold: number
  read: boolean
}

export interface EnergyPrediction {
  date: string
  predicted: number
  actual?: number
}
