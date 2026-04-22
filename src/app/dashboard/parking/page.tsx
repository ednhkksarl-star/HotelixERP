"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Car, Plus, ArrowLeft, Loader2, Search, MapPin, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { showToast } from "@/components/ui/Toast";

export default function ParkingPage() {
  const [spots, setSpots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    number: "",
    type: "STANDARD",
    level: "RDC",
    notes: ""
  });

  useEffect(() => {
    fetchSpots();
  }, []);

  const fetchSpots = async () => {
    try {
      const res = await fetch("/api/parking/spots");
      const data = await res.json();
      if (data.success) {
        setSpots(data.data);
      }
    } catch (error) {
      console.error("Error fetching parking spots:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/parking/spots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        showToast("Place de parking ajoutée avec succès", "success");
        setShowAddModal(false);
        setFormData({ number: "", type: "STANDARD", level: "RDC", notes: "" });
        fetchSpots();
      } else {
        showToast(data.error || "Erreur lors de l'ajout", "error");
      }
    } catch (error) {
      showToast("Erreur de connexion", "error");
    }
  };

  const filteredSpots = spots.filter(s => 
    s.number.toLowerCase().includes(search.toLowerCase()) ||
    s.vehiclePlate?.toLowerCase().includes(search.toLowerCase())
  );

  const availableCount = spots.filter(s => s.status === "AVAILABLE").length;
  const occupiedCount = spots.filter(s => s.status === "OCCUPIED").length;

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
              <h1 className="text-2xl font-black text-[var(--color-text-primary)] tracking-tight">Gestion du Parking</h1>
              <p className="text-sm font-medium text-[var(--color-text-muted)]">Surveillance et attribution des places.</p>
            </div>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-[var(--color-warning)] text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:shadow-premium hover:bg-[var(--color-warning-dark)] transition-all active:scale-95"
          >
            <Plus size={18} />
            Ajouter une place
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <KpiCard
             title="Places Libres"
             value={availableCount}
             icon={<CheckCircle2 size={20} />}
             color="bg-green-500/10 text-green-500 border-green-500/20"
             footer="Prêt à l'usage"
           />
           <KpiCard
             title="Places Occupées"
             value={occupiedCount}
             icon={<Clock size={20} />}
             color="bg-blue-500/10 text-blue-500 border-blue-500/20"
             footer="Véhicules garés"
           />
           <KpiCard
             title="Total Places"
             value={spots.length}
             icon={<Car size={20} />}
             color="bg-purple-500/10 text-purple-500 border-purple-500/20"
             footer="Capacité totale"
           />
        </div>

        {/* Search & Actions */}
        <div className="bg-[var(--color-bg-primary)] p-4 rounded-3xl border border-[var(--color-border-light)] shadow-premium flex flex-col md:flex-row gap-4 items-center justify-between">
           <div className="relative w-full md:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-warning)] transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Rechercher une place ou plaque..." 
                className="w-full pl-12 pr-4 py-3 bg-[var(--color-bg-secondary)] border-2 border-transparent rounded-2xl text-sm font-bold outline-none focus:bg-[var(--color-bg-primary)] focus:border-[var(--color-warning)]/20 focus:ring-4 focus:ring-[var(--color-warning)]/10 transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
           </div>
           <div className="flex gap-2">
              <button className="px-4 py-2 rounded-xl border border-[var(--color-border-light)] text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)] hover:bg-[var(--color-bg-secondary)] transition-all">
                Tous
              </button>
              <button className="px-4 py-2 rounded-xl border border-[var(--color-border-light)] text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)] hover:bg-[var(--color-bg-secondary)] transition-all">
                Libres
              </button>
           </div>
        </div>

        {/* Parking Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
           {loading ? (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-[var(--color-text-muted)]">
                 <Loader2 className="animate-spin mb-4" size={40} />
                 <p className="font-bold uppercase tracking-widest text-xs">Chargement du parking...</p>
              </div>
           ) : filteredSpots.length > 0 ? (
              filteredSpots.map((spot) => (
                <div 
                  key={spot.id}
                  className={`relative p-6 rounded-3xl border-2 transition-all cursor-pointer group hover:scale-105 ${
                    spot.status === 'AVAILABLE' 
                    ? 'bg-green-500/5 border-green-500/20 hover:border-green-500/40' 
                    : spot.status === 'OCCUPIED'
                    ? 'bg-blue-500/5 border-blue-500/20 hover:border-blue-500/40'
                    : 'bg-orange-500/5 border-orange-500/20 hover:border-orange-500/40'
                  }`}
                >
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className={`p-3 rounded-2xl ${
                      spot.status === 'AVAILABLE' ? 'bg-green-500/10 text-green-600' : 'bg-blue-500/10 text-blue-600'
                    }`}>
                      <Car size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-[var(--color-text-primary)]">{spot.number}</h3>
                      <p className="text-[10px] font-bold uppercase tracking-tighter text-[var(--color-text-muted)]">{spot.level || "Niveau 0"}</p>
                    </div>
                    {spot.vehiclePlate ? (
                      <div className="bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-sm">
                        <p className="text-[10px] font-black tracking-widest">{spot.vehiclePlate}</p>
                      </div>
                    ) : (
                      <p className="text-[10px] font-bold text-green-600 uppercase">Disponible</p>
                    )}
                  </div>
                </div>
              ))
           ) : (
              <div className="col-span-full py-20 bg-[var(--color-bg-primary)] rounded-3xl border border-dashed border-[var(--color-border-light)] flex flex-col items-center justify-center text-[var(--color-text-muted)]">
                 <Car size={48} className="mb-4 opacity-20" />
                 <p className="font-bold uppercase tracking-widest text-xs">Aucune place trouvée</p>
              </div>
           )}
        </div>

        {/* Modal Ajout Place */}
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
             <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-100">
                <div className="p-8">
                   <div className="flex justify-between items-center mb-8">
                      <div>
                         <h2 className="text-2xl font-black text-slate-900 tracking-tight">Nouvelle Place</h2>
                         <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Configuration du parking</p>
                      </div>
                      <button 
                        onClick={() => setShowAddModal(false)}
                        className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-colors"
                      >
                        <Plus size={20} className="rotate-45" />
                      </button>
                   </div>

                   <form onSubmit={handleCreateSpot} className="space-y-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Numéro de place</label>
                         <input 
                           type="text" 
                           required
                           placeholder="ex: P-001, B-01..."
                           className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[var(--color-warning)]/20 focus:bg-white transition-all font-bold" 
                           value={formData.number}
                           onChange={(e) => setFormData({...formData, number: e.target.value})}
                         />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Type</label>
                            <select 
                              className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[var(--color-warning)]/20 focus:bg-white transition-all font-bold appearance-none cursor-pointer"
                              value={formData.type}
                              onChange={(e) => setFormData({...formData, type: e.target.value})}
                            >
                               <option value="STANDARD">Standard</option>
                               <option value="VIP">VIP</option>
                               <option value="DISABLED">PMR</option>
                               <option value="ELECTRIC">Électrique</option>
                            </select>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Niveau</label>
                            <input 
                              type="text" 
                              placeholder="ex: RDC, S-1..."
                              className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[var(--color-warning)]/20 focus:bg-white transition-all font-bold" 
                              value={formData.level}
                              onChange={(e) => setFormData({...formData, level: e.target.value})}
                            />
                         </div>
                      </div>

                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Notes (Optionnel)</label>
                         <textarea 
                           className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[var(--color-warning)]/20 focus:bg-white transition-all font-bold resize-none h-24" 
                           placeholder="Détails supplémentaires..."
                           value={formData.notes}
                           onChange={(e) => setFormData({...formData, notes: e.target.value})}
                         ></textarea>
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-[0.98] mt-4"
                      >
                        Enregistrer la place
                      </button>
                   </form>
                </div>
             </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
