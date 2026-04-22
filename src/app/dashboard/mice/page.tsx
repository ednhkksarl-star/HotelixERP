"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Users, Calendar, Plus, MapPin, ArrowLeft, Loader2, Video, Utensils, BarChart3 } from "lucide-react";
import Link from "next/link";
import { KpiCard } from "@/components/dashboard/KpiCard";
import MiceEventModal from "@/components/dashboard/mice/MiceEventModal";

export default function MicePage() {
  const [spaces, setSpaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [eventsCount, setEventsCount] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [spacesRes, eventsRes] = await Promise.all([
        fetch("/api/mice/spaces"),
        fetch("/api/mice/events")
      ]);
      
      const spacesData = await spacesRes.json();
      const eventsData = await eventsRes.json();

      if (spacesData.success) setSpaces(spacesData.data);
      if (eventsData.success) setEventsCount(eventsData.data.length);
    } catch (error) {
      console.error("Error fetching MICE data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full h-full flex flex-col p-4 lg:p-8 overflow-y-auto bg-[var(--color-bg-secondary)] space-y-6 transition-colors duration-300">
        
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-3 bg-[var(--color-bg-primary)] rounded-xl shadow-premium hover:bg-[var(--color-bg-hover)] transition-all text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] group border border-[var(--color-border-light)]">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-[var(--color-text-primary)] tracking-tight">MICE & Événements (5⭐)</h1>
              <p className="text-sm font-medium text-[var(--color-text-muted)]">Gestion des salles, séminaires et banquets.</p>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[var(--color-warning)] text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:shadow-premium hover:bg-[var(--color-warning-dark)] transition-all active:scale-95"
          >
            <Plus size={18} />
            Nouvel Événement
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
           <KpiCard
             title="Événements ce mois"
             value={eventsCount}
             icon={<Calendar size={20} />}
             color="bg-blue-500/10 text-blue-500 border-blue-500/20"
             footer="Prochain : --"
           />
           <KpiCard
             title="Salles Disponibles"
             value={`${spaces.length}`}
             icon={<MapPin size={20} />}
             color="bg-purple-500/10 text-purple-500 border-purple-500/20"
             footer="Total Espaces"
           />
           <KpiCard
             title="Participants prévus"
             value="0"
             icon={<Users size={20} />}
             color="bg-green-500/10 text-green-500 border-green-500/20"
             footer="Banquets & Meetings"
           />
           <KpiCard
             title="Revenus MICE (Mois)"
             value="0 USD"
             icon={<BarChart3 size={20} />}
             color="bg-orange-500/10 text-orange-500 border-orange-500/20"
             footer="Prévisions stables"
           />
        </div>

        {/* List of Spaces */}
        <div className="space-y-4">
           <div className="flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[var(--color-warning)] rounded-full"></span>
              <h2 className="text-lg font-bold text-[var(--color-text-primary)]">Salles & Espaces Disponibles</h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                 [1, 2, 3].map(i => (
                    <div key={i} className="h-64 bg-[var(--color-bg-primary)] rounded-3xl border border-[var(--color-border-light)] animate-pulse shadow-premium" />
                 ))
              ) : spaces.map(space => (
                 <div key={space.id} className="bg-[var(--color-bg-primary)] rounded-3xl border border-[var(--color-border-light)] shadow-premium overflow-hidden group hover:scale-[1.02] transition-all duration-300">
                    <div className="p-6">
                       <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-black text-[var(--color-text-primary)]">{space.name}</h3>
                          <span className="p-2 bg-[var(--color-bg-tertiary)] rounded-xl text-[var(--color-warning)] group-hover:scale-110 transition-transform">
                             <MapPin size={20} />
                          </span>
                       </div>
                       
                       <div className="space-y-3 mb-6">
                          <div className="flex items-center gap-3 text-sm font-medium text-[var(--color-text-secondary)]">
                             <Users size={16} />
                             Capacité : {space.capacity} pax
                          </div>
                          <div className="flex items-center gap-3 text-sm font-medium text-[var(--color-text-secondary)]">
                             <BarChart3 size={16} />
                             Tarif : {space.hourlyRate} USD / heure
                          </div>
                       </div>

                       <div className="flex flex-wrap gap-2 pt-4 border-t border-[var(--color-border-light)]">
                          {(space.equipment || []).map((item: string, idx: number) => (
                             <span key={idx} className="px-3 py-1 bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] text-[10px] font-black uppercase tracking-widest rounded-lg">
                                {item}
                             </span>
                          ))}
                       </div>
                    </div>
                    <button className="w-full py-4 bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] font-black uppercase tracking-widest text-xs hover:bg-[var(--color-bg-hover)] transition-colors border-t border-[var(--color-border-light)]">
                       Voir le planning
                    </button>
                 </div>
              ))}
           </div>
        </div>

        <MiceEventModal 
           isOpen={isModalOpen} 
           onClose={() => setIsModalOpen(false)} 
           onSuccess={fetchData} 
        />
      </div>
    </DashboardLayout>
  );
}
