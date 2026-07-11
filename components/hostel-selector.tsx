"use client"

import { useState } from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { floors, hostels, roomNumbers } from "@/lib/mock-data"
import type { Floor, Hostel } from "@/types"

interface HostelSelectorProps {
  onSelectionChange: (selection: {
    hostel: Hostel | null
    floor: Floor | null
    room: number | null
  }) => void
}

export function HostelSelector({ onSelectionChange }: HostelSelectorProps) {
  const [open, setOpen] = useState(false)
  const [selectedHostel, setSelectedHostel] = useState<Hostel | null>(null)

  const [floorOpen, setFloorOpen] = useState(false)
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null)

  const [roomOpen, setRoomOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<number | null>(null)

  const handleHostelSelect = (hostel: Hostel) => {
    setSelectedHostel(hostel)
    setSelectedFloor(null)
    setSelectedRoom(null)
    onSelectionChange({ hostel, floor: null, room: null })
    setOpen(false)
  }

  const handleFloorSelect = (floor: Floor) => {
    setSelectedFloor(floor)
    setSelectedRoom(null)
    onSelectionChange({ hostel: selectedHostel, floor, room: null })
    setFloorOpen(false)
  }

  const handleRoomSelect = (room: number) => {
    setSelectedRoom(room)
    onSelectionChange({ hostel: selectedHostel, floor: selectedFloor, room })
    setRoomOpen(false)
  }

  return (
    <div className="flex flex-col sm:flex-row gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full sm:w-[200px] justify-between"
          >
            {selectedHostel || "Select Hostel"}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full sm:w-[200px] p-0">
          <Command>
            <CommandInput placeholder="Search hostel..." />
            <CommandList>
              <CommandEmpty>No hostel found.</CommandEmpty>
              <CommandGroup>
                {hostels.map((hostel) => (
                  <CommandItem key={hostel} value={hostel} onSelect={() => handleHostelSelect(hostel as Hostel)}>
                    <Check className={cn("mr-2 h-4 w-4", selectedHostel === hostel ? "opacity-100" : "opacity-0")} />
                    {hostel}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Popover open={floorOpen} onOpenChange={setFloorOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={floorOpen}
            className="w-full sm:w-[200px] justify-between"
            disabled={!selectedHostel}
          >
            {selectedFloor ? `${selectedFloor} Floor` : "Select Floor"}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full sm:w-[200px] p-0">
          <Command>
            <CommandInput placeholder="Search floor..." />
            <CommandList>
              <CommandEmpty>No floor found.</CommandEmpty>
              <CommandGroup>
                {floors.map((floor) => (
                  <CommandItem key={floor} value={floor} onSelect={() => handleFloorSelect(floor as Floor)}>
                    <Check className={cn("mr-2 h-4 w-4", selectedFloor === floor ? "opacity-100" : "opacity-0")} />
                    {floor} Floor
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Popover open={roomOpen} onOpenChange={setRoomOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={roomOpen}
            className="w-full sm:w-[200px] justify-between"
            disabled={!selectedFloor}
          >
            {selectedRoom ? `Room ${selectedRoom}` : "Select Room"}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full sm:w-[200px] p-0">
          <Command>
            <CommandInput placeholder="Search room..." />
            <CommandList>
              <CommandEmpty>No room found.</CommandEmpty>
              <CommandGroup className="max-h-[200px] overflow-y-auto">
                {roomNumbers.map((room) => (
                  <CommandItem key={room} value={room.toString()} onSelect={() => handleRoomSelect(room)}>
                    <Check className={cn("mr-2 h-4 w-4", selectedRoom === room ? "opacity-100" : "opacity-0")} />
                    Room {room}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
