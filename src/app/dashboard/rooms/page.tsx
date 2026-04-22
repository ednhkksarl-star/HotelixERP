"use client";

import { Bed, Plus, Search, X, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useState, useEffect } from "react";
import { showToast } from "@/components/ui/Toast";

export default function RoomsPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [rooms, setRooms] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setLoadingSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    number: "",
    floor: "1",
    categoryId: "",
    price: ""
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [roomsRes, catsRes] = await Promise.all([
        fetch("/api/rooms"),
        fetch("/api/room-categories")
      ]);
      
      const roomsData = await roomsRes.json();
      const catsData = await catsRes.json();

      if (roomsData.success) setRooms(roomsData.data);
      if (catsData.success) {
        setCategories(catsData.data);
        if (catsData.data.length > 0) {
          setFormData(prev => ({ ...prev, categoryId: catsData.data[0].id }));
        }
      }
    } catch (error) {
      console.error("Error fetching rooms:", error);
      showToast("Erreur lors du chargement des données", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoadingSubmitting(true);
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (data.success) {
        showToast("Chambre ajoutée avec succès", "success");
        setShowAddModal(false);
        setFormData({ number: "", floor: "1", categoryId: categories[0]?.id || "", price: "" });
        fetchData();
      } else {
        showToast(data.error || "Erreur lors de l'ajout", "error");
      }
    } catch (error) {
      showToast("Erreur réseau", "error");
    } finally {
      setLoadingSubmitting(false);
    }
  };

  const filteredRooms = activeFilter === "ALL" 
    ? rooms 
    : rooms.filter(r => r.status === activeFilter);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-500';
      case 'OCCUPIED': return 'bg-blue-500';
      case 'DIRTY': return 'bg-orange-500';
      case 'MAINTENANCE': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'Disponible';
      case 'OCCUPIED': return 'Occupée';
      case 'DIRTY': return 'À nettoyer';
      case 'MAINTENANCE': return 'Maintenance';
      default: return status;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="w-full h-full flex flex-col p-4 lg:p-8 overflow-y-auto bg-gray-50/50 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-3 bg-white rounded-2xl shadow-sm hover:bg-slate-50 transition-all text-slate-400 hover:text-slate-900 group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Gestion des Chambres</h1>
              <p className="text-sm font-medium text-slate-400">Contrôlez l'état et la disponibilité de vos unités.</p>
            </div>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
          >
            <Plus size={18} />
            Ajouter une Chambre
          </button>
        </div>

        {/* Filters / Status Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
           <button 
             onClick={() => setActiveFilter("ALL")}
             className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === 'ALL' ? 'bg-slate-900 text-white shadow-md' : 'bg-white border border-gray-100 text-slate-400 hover:bg-gray-50'}`}
           >Toutes ({rooms.length})</button>
           <button 
             onClick={() => setActiveFilter("AVAILABLE")}
             className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === 'AVAILABLE' ? 'bg-green-500 text-white shadow-md' : 'bg-white border border-gray-100 text-slate-400 hover:bg-gray-50'}`}
           >Disponibles ({rooms.filter((r: any) => r.status === 'AVAILABLE').length})</button>
           <button 
             onClick={() => setActiveFilter("OCCUPIED")}
             className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === 'OCCUPIED' ? 'bg-blue-500 text-white shadow-md' : 'bg-white border border-gray-100 text-slate-400 hover:bg-gray-50'}`}
           >Occupées ({rooms.filter((r: any) => r.status === 'OCCUPIED').length})</button>
           <button 
             onClick={() => setActiveFilter("DIRTY")}
             className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === 'DIRTY' ? 'bg-orange-500 text-white shadow-md' : 'bg-white border border-gray-100 text-slate-400 hover:bg-gray-50'}`}
           >Sales ({rooms.filter((r: any) => r.status === 'DIRTY').length})</button>
        </div>

        {/* Room Grid */}
        {filteredRooms.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
             {filteredRooms.map((room, i) => (
               <div 
                 key={i} 
                 onClick={() => setSelectedRoom(room)}
                 className="bg-white p-6 rounded-[2rem] border border-gray-50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden"
               >
                  <div className="flex justify-between items-start mb-4 relative z-10">
                     <span className="text-2xl font-black text-slate-900 tracking-tighter">{room.number}</span>
                     <div className={`w-3 h-3 rounded-full ${getStatusColor(room.status)} shadow-[0_0_12px_rgba(0,0,0,0.1)]`} />
                  </div>
                  <div className="space-y-1 relative z-10">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{room.category?.name}</p>
                     <p className="text-sm font-black text-blue-500">${Number(room.price || room.category?.basePrice)}/nuit</p>
                  </div>
                  <div className="absolute -bottom-4 -right-4 opacity-5 group-hover:scale-110 transition-transform">
                     <Bed size={80} className="text-slate-900" />
                  </div>
               </div>
             ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-white rounded-[3rem] border border-gray-100 shadow-sm min-h-[400px]">
             <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mb-4">
                <Bed size={40} />
             </div>
             <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Aucune chambre trouvée</h3>
             <p className="text-sm text-slate-400 max-w-xs mt-1 font-medium">Commencez par configurer vos unités d&apos;hébergement pour gérer les réservations.</p>
             <button 
               onClick={() => setShowAddModal(true)}
               className="mt-6 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:shadow-lg active:scale-95 transition-all"
             >
                Ajouter ma première chambre
             </button>
          </div>
        )}

        {/* Add Room Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
               <form onSubmit={handleAddRoom}>
                 <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-slate-50/50">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Nouvelle Unité</h2>
                    <button type="button" onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
                       <X size={24} className="text-slate-400" />
                    </button>
                 </div>
                 <div className="p-8 grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Numéro</label>
                       <input 
                        type="text" 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900" 
                        placeholder="ex: 101" 
                        value={formData.number}
                        onChange={(e) => setFormData({...formData, number: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Étage</label>
                       <input 
                        type="number" 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900" 
                        placeholder="ex: 1" 
                        value={formData.floor}
                        onChange={(e) => setFormData({...formData, floor: e.target.value})}
                       />
                    </div>
                    <div className="col-span-2 space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Catégorie</label>
                       <select 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900 appearance-none"
                        value={formData.categoryId}
                        onChange={(e) => setFormData({...formData, categoryId: e.target.value})}
                       >
                          {categories.map((cat: any) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Prix ($ - Optionnel)</label>
                       <input 
                        type="number" 
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900" 
                        placeholder="ex: 85" 
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                       />
                    </div>
                 </div>
                 <div className="p-8 bg-slate-50/80 flex gap-4">
                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-900 transition-colors">Annuler</button>
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="flex-1 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:shadow-xl hover:shadow-slate-900/20 active:scale-95 transition-all disabled:opacity-50"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Créer l'unité"}
                    </button>
                 </div>
               </form>
            </div>
          </div>
        )}

        {/* Room Details Modal */}
        {selectedRoom && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
               <div className="p-8 border-b border-gray-50 bg-slate-900 text-white flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                        <Bed size={24} />
                     </div>
                     <div>
                        <h2 className="text-2xl font-black tracking-tighter">Chambre {selectedRoom.number}</h2>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Étage {selectedRoom.floor}</p>
                     </div>
                  </div>
                  <button onClick={() => setSelectedRoom(null)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                     <X size={24} />
                  </button>
               </div>
               <div className="p-8 space-y-8">
                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-4 bg-slate-50 rounded-2xl">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Statut Actuel</p>
                        <div className="flex items-center gap-2">
                           <div className={`w-2 h-2 rounded-full ${getStatusColor(selectedRoom.status)}`} />
                           <span className="text-sm font-black text-slate-900">{getStatusLabel(selectedRoom.status)}</span>
                        </div>
                     </div>
                     <div className="p-4 bg-slate-50 rounded-2xl">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Type</p>
                        <span className="text-sm font-black text-slate-900 truncate">{selectedRoom.category?.name}</span>
                     </div>
                  </div>

                  <div className="space-y-3">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Actions Rapides</p>
                     <div className="grid grid-cols-2 gap-3">
                        <button className="flex items-center gap-3 p-4 bg-white border border-gray-100 rounded-2xl hover:bg-slate-50 transition-all group">
                           <Bed size={18} className="text-slate-400 group-hover:text-blue-500" />
                           <span className="text-xs font-bold text-slate-600">Détails</span>
                        </button>
                        <button className="flex items-center gap-3 p-4 bg-white border border-gray-100 rounded-2xl hover:bg-slate-50 transition-all group">
                           <Search size={18} className="text-slate-400 group-hover:text-blue-500" />
                           <span className="text-xs font-bold text-slate-600">Historique</span>
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
