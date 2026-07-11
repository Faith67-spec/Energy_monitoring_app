import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatEnergy(value: number): string {
  return `${value.toFixed(2)} kWh`
}

export function getEnergyStatusColor(current: number, threshold: number): string {
  const ratio = current / threshold

  if (ratio >= 1) {
    return "text-red-500"
  } else if (ratio >= 0.8) {
    return "text-amber-500"
  } else {
    return "text-green-500"
  }
}
