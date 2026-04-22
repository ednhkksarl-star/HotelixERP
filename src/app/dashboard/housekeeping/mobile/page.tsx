"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { CheckCircle2, AlertCircle, Clock, Trash2, ArrowLeft, RefreshCw, Smartphone } from "lucide-react";
import Link from "next/link";

export default function HousekeepingMobilePage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const mockTasks = [
    { id: "101", room: "101", type: "Full Clean", status: "PENDING", priority: "HIGH" },
    { id: "102", room: "102", type: "Stay Over", status: "IN_PROGRESS", priority: "MEDIUM" },
    { id: "105", room: "105", type: "Touch Up", status: "DONE", priority: "LOW" },
    { id: "201", room: "201", type: "Full Clean", status: "PENDING", priority: "HIGH" },
  ];

  useEffect(() => {
    setTimeout(() => {
        setTasks(mockTasks);
        setLoading(false);
    }, 600);
  }, []);

  const getStatusColor = (status: string) => {
     switch(status) {
        case "DONE": return "bg-green-500/10 text-green-500 border-green-500/20";
        case "IN_PROGRESS": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
        default: return "bg-orange-500/10 text-orange-500 border-orange-500/20";
     }
  };

  return (
    <DashboardLayout>
      <div className="w-full h-full flex flex-col bg-[var(--color-bg-secondary)] overflow-hidden">
        
        {/* Mobile Header (Optimized) */}
        <div className="p-4 lg:p-6 bg-[var(--color-bg-primary)] border-b border-[var(--color-border-light)] flex justify-between items-center shrink-0">
           <div className="flex items-center gap-3">
              <Link href="/dashboard" className="p-2 bg-[var(--color-bg-tertiary)] rounded-lg text-[var(--color-text-muted)]">
                 <ArrowLeft size={18} />
              </Link>
              <h1 className="text-lg font-black text-[var(--color-text-primary)] uppercase tracking-tight flex items-center gap-2">
                 <Smartphone size={18} className="text-[var(--color-warning)]" />
                 Housekeeping
              </h1>
           </div>
           <button className="p-2 text-[var(--color-warning)] hover:rotate-180 transition-transform duration-500">
              <RefreshCw size={18} />
           </button>
        </div>

        {/* Task List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
           
           <div className="flex justify-between items-center mb-2">
              <p className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest">Tâches du jour ({tasks.length})</p>
              <span className="px-2 py-0.5 bg-[var(--color-warning)]/10 text-[var(--color-warning)] text-[10px] font-bold rounded-md">85% Complété</span>
           </div>

           {loading ? (
              [1, 2, 3].map(i => (
                 <div key={i} className="h-32 bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-light)] animate-pulse shadow-sm" />
              ))
           ) : tasks.map(task => (
              <div key={task.id} className="bg-[var(--color-bg-primary)] rounded-3xl border border-[var(--color-border-light)] shadow-premium overflow-hidden group active:scale-[0.98] transition-all duration-200">
                 <div className="p-5">
                    <div className="flex justify-between items-start mb-4">
                       <div>
                          <p className="text-[10px] font-black text-[var(--color-text-muted)] uppercase mb-1">Chambre</p>
                          <h2 className="text-2xl font-black text-[var(--color-text-primary)]">{task.room}</h2>
                       </div>
                       <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${getStatusColor(task.status)}`}>
                          {task.status.replace("_", " ")}
                       </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-bold text-[var(--color-text-secondary)] mb-6">
                       <span className="flex items-center gap-2">
                          <Trash2 size={14} className="text-orange-500" />
                          {task.type}
                       </span>
                       <span className="flex items-center gap-2">
                          <Clock size={14} className="text-blue-500" />
                          {task.priority === "HIGH" ? "Urgent" : "Standard"}
                       </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                       <button className="py-3 bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-[var(--color-border-light)] transition-colors">
                          Signaler un Incident
                       </button>
                       <button className="py-3 bg-[var(--color-success)] text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-sm hover:opacity-90 transition-opacity">
                          Fin de Tâche
                       </button>
                    </div>
                 </div>
              </div>
           ))}
        </div>

        {/* Global Stats Footer */}
        <div className="p-4 bg-[var(--color-bg-primary)] border-t border-[var(--color-border-light)] flex justify-around items-center shrink-0">
           <div className="text-center">
              <p className="text-lg font-black text-[var(--color-text-primary)]">12</p>
              <p className="text-[8px] font-black text-[var(--color-text-muted)] uppercase tracking-widest">Restantes</p>
           </div>
           <div className="w-px h-8 bg-[var(--color-border-light)]" />
           <div className="text-center">
              <p className="text-lg font-black text-[var(--color-success)]">45</p>
              <p className="text-[8px] font-black text-[var(--color-text-muted)] uppercase tracking-widest">Terminées</p>
           </div>
           <div className="w-px h-8 bg-[var(--color-border-light)]" />
           <div className="text-center">
              <p className="text-lg font-black text-orange-500">2</p>
              <p className="text-[8px] font-black text-[var(--color-text-muted)] uppercase tracking-widest">Incidents</p>
           </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
