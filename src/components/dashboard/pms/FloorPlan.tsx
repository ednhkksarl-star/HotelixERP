"use client";

import { useState } from "react";
import { Bed, Info, CheckCircle2, AlertCircle, Wrench, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface Room {
  id: string;
  number: string;
  floor: number;
  status: "AVAILABLE" | "OCCUPIED" | "DIRTY" | "MAINTENANCE" | "RESERVED";
  category: string;
}

const statusConfig = {
  AVAILABLE: { icon: CheckCircle2, color: "bg-green-500", text: "Disponible", light: "bg-green-50 text-green-600" },
  OCCUPIED: { icon: Bed, color: "bg-blue-500", text: "Occupée", light: "bg-blue-50 text-blue-600" },
  DIRTY: { icon: Sparkles, color: "bg-yellow-500", text: "À Nettoyer", light: "bg-yellow-50 text-yellow-600" },
  MAINTENANCE: { icon: Wrench, color: "bg-red-500", text: "Maintenance", light: "bg-red-50 text-red-600" },
  RESERVED: { icon: Info, color: "bg-purple-500", text: "Réservée", light: "bg-purple-50 text-purple-600" },
};

export function FloorPlan({ rooms }: { rooms: Room[] }) {
  const [selectedFloor, setSelectedFloor] = useState<number | "all">("all");
  
  const floors = Array.from(new Set(rooms.map(r => r.floor))).sort();
  const filteredRooms = selectedFloor === "all" ? rooms : rooms.filter(r => r.floor === selectedFloor);

  return (
    <div className="space-y-6">
      {/* Floor Selector */}
      <div className="flex gap-2 p-1 bg-[var(--color-bg-tertiary)] rounded-xl w-fit border border-[var(--color-border-light)]">
        <button
          onClick={() => setSelectedFloor("all")}
          className={cn(
            "px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
            selectedFloor === "all" 
              ? "bg-[var(--color-primary)] text-white shadow-md" 
              : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
          )}
        >
          Tous
        </button>
        {floors.map(floor => (
          <button
            key={floor}
            onClick={() => setSelectedFloor(floor)}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all",
              selectedFloor === floor 
                ? "bg-[var(--color-primary)] text-white shadow-md" 
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            )}
          >
            Étage {floor}
          </button>
        ))}
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {filteredRooms.map(room => {
          const config = statusConfig[room.status];
          const Icon = config.icon;
          
          return (
            <div
              key={room.id}
              className={cn(
                "group relative p-4 rounded-2xl border transition-all duration-300 cursor-pointer shadow-premium hover:scale-[1.05] hover:shadow-premium-lg",
                "bg-[var(--color-bg-primary)] border-[var(--color-border-light)] hover:border-[var(--color-primary)]"
              )}
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-xl font-black text-[var(--color-text-primary)] leading-none">
                  {room.number}
                </span>
                <div className={cn("p-1.5 rounded-lg", config.light)}>
                  <Icon size={16} />
                </div>
              </div>
              
              <div className="space-y-1">
                <p className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest truncate">
                  {room.category}
                </p>
                <div className="flex items-center gap-2">
                  <div className={cn("w-2 h-2 rounded-full", config.color)} />
                  <span className="text-[10px] font-bold text-[var(--color-text-secondary)]">
                    {config.text}
                  </span>
                </div>
              </div>

              {/* Hover Badge */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="flex gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)] animate-pulse" />
                 </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
