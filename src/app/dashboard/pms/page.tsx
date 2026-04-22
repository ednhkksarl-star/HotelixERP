"use client";

import { Hotel, Plus, Search, X, ArrowLeft, Loader2, Calendar, User, DollarSign } from "lucide-react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useState, useEffect } from "react";
import { showToast } from "@/components/ui/Toast";

export default function PMSPage() {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [rooms, setRooms] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeFloor, setActiveFloor] = useState<number | "ALL">("ALL");

  // Booking form state
  const [formData, setFormData] = useState({
    clientId: "",
    roomId: "",
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    totalAmount: "",
    paidAmount: "0",
    status: "CONFIRMED"
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [roomsRes, clientsRes] = await Promise.all([
        fetch("/api/rooms"),
        fetch("/api/clients")
      ]);
      
      const roomsData = await roomsRes.json();
      const clientsData = await clientsRes.json();

      if (roomsData.success) setRooms(roomsData.data);
      // Client API returns raw array based on route.ts
      if (Array.isArray(clientsData)) setClients(clientsData);
      
    } catch (error) {
      console.error("Error fetching PMS data:", error);
      showToast("Erreur lors du chargement des données", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientId || !formData.roomId) {
      showToast("Veuillez sélectionner un client et une chambre", "error");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (data.success) {
        showToast("Réservation créée avec succès", "success");
        setShowBookingModal(false);
        fetchData(); // Refresh rooms to see status change if checked-in
      } else {
        showToast(data.error || "Erreur lors de la réservation", "error");
      }
    } catch (error) {
      showToast("Erreur réseau", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const floors = Array.from(new Set(rooms.map(r => r.floor))).sort();
  const filteredRooms = activeFloor === "ALL" 
    ? rooms 
    : rooms.filter(r => r.floor === activeFloor);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-500';
      case 'OCCUPIED': return 'bg-blue-500';
      case 'DIRTY': return 'bg-orange-500';
      case 'MAINTENANCE': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 text-[#00d3fa] animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="w-full h-full flex flex-col p-4 lg:p-8 overflow-y-auto bg-slate-50/50 space-y-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-3 bg-white rounded-2xl shadow-sm hover:bg-slate-50 transition-all text-slate-400 hover:text-slate-900 group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Planning & Réservations</h1>
              <p className="text-sm font-medium text-slate-400">Gérez vos arrivées et départs en temps réel.</p>
            </div>
          </div>
          <button 
            onClick={() => setShowBookingModal(true)}
            className="bg-[#00d3fa] text-white px-8 py-4 rounded-[2rem] font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:bg-[#00b8e6] transition-all shadow-[0_10px_20px_rgba(0,211,250,0.2)] active:scale-95"
          >
            <Plus size={18} />
            Réserver
          </button>
        </div>

        {/* Stats Header */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           {[
             { label: "Occupation", val: `${Math.round((rooms.filter(r => r.status === 'OCCUPIED').length / rooms.length) * 100) || 0}%` },
             { label: "Arrivées", val: "0" },
             { label: "Départs", val: "0" },
             { label: "RevPAR", val: "$0" }
           ].map((stat, i) => (
             <div key={i} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-black text-slate-900 tracking-tighter">{stat.val}</p>
             </div>
           ))}
        </div>

        {/* Floor Selection */}
        <div className="flex flex-col space-y-4">
           <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
             <span className="w-1.5 h-6 bg-[#00d3fa] rounded-full"></span>
             Plan d'Étage Interactif (5⭐)
           </h2>
           <div className="flex gap-2">
              <button 
                onClick={() => setActiveFloor("ALL")}
                className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeFloor === 'ALL' ? 'bg-[#00d3fa] text-white shadow-md' : 'bg-white text-slate-400 hover:bg-slate-50 border border-gray-100'}`}
              >Tous</button>
              {floors.map(floor => (
                <button 
                  key={floor}
                  onClick={() => setActiveFloor(floor)}
                  className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeFloor === floor ? 'bg-[#00d3fa] text-white shadow-md' : 'bg-white text-slate-400 hover:bg-slate-50 border border-gray-100'}`}
                >Étage {floor}</button>
              ))}
           </div>
        </div>

        {/* Grid Display */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
           {filteredRooms.map((room, i) => (
             <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-gray-50 shadow-sm hover:shadow-xl transition-all cursor-pointer group relative overflow-hidden">
                <div className="flex justify-between items-start mb-4">
                   <span className="text-2xl font-black text-slate-900 tracking-tighter">{room.number}</span>
                   <div className={`p-2 rounded-xl ${getStatusColor(room.status)}/10`}>
                      <Hotel size={16} className={getStatusColor(room.status).replace('bg-', 'text-')} />
                   </div>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{room.category?.name}</p>
                   <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(room.status)} shadow-[0_0_8px_${getStatusColor(room.status).replace('bg-', '')}]`} />
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                        {room.status === 'AVAILABLE' ? 'Disponible' : room.status}
                      </span>
                   </div>
                </div>
             </div>
           ))}
        </div>

        {/* Booking Modal */}
        {showBookingModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-white/20 animate-in zoom-in-95 duration-300">
               <form onSubmit={handleCreateBooking}>
                 <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-slate-50/50">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-[#00d3fa] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#00d3fa]/20">
                          <Plus size={24} />
                       </div>
                       <div>
                          <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Nouvelle Réservation</h2>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enregistrement Rapide</p>
                       </div>
                    </div>
                    <button type="button" onClick={() => setShowBookingModal(false)} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
                       <X size={24} className="text-slate-400" />
                    </button>
                 </div>
                 
                 <div className="p-8 grid grid-cols-2 gap-8">
                    {/* Client Selection */}
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                          <User size={12} /> Client
                       </label>
                       <select 
                         required
                         className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900 appearance-none"
                         value={formData.clientId}
                         onChange={(e) => setFormData({...formData, clientId: e.target.value})}
                       >
                          <option value="">Sélectionner un client</option>
                          {clients.map(c => (
                            <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                          ))}
                       </select>
                    </div>

                    {/* Room Selection */}
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                          <Hotel size={12} /> Chambre
                       </label>
                       <select 
                         required
                         className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900 appearance-none"
                         value={formData.roomId}
                         onChange={(e) => {
                            const room = rooms.find(r => r.id === e.target.value);
                            setFormData({
                              ...formData, 
                              roomId: e.target.value,
                              totalAmount: room ? (room.price || room.category?.basePrice).toString() : ""
                            });
                         }}
                       >
                          <option value="">Sélectionner une chambre</option>
                          {rooms.filter(r => r.status === 'AVAILABLE').map(r => (
                            <option key={r.id} value={r.id}>N°{r.number} - {r.category?.name}</option>
                          ))}
                       </select>
                    </div>

                    {/* Dates */}
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                          <Calendar size={12} /> Arrivée
                       </label>
                       <input 
                         type="date" 
                         required
                         className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900" 
                         value={formData.checkIn}
                         onChange={(e) => setFormData({...formData, checkIn: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                          <Calendar size={12} /> Départ
                       </label>
                       <input 
                         type="date" 
                         required
                         className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900" 
                         value={formData.checkOut}
                         onChange={(e) => setFormData({...formData, checkOut: e.target.value})}
                       />
                    </div>

                    {/* Amount */}
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                          <DollarSign size={12} /> Montant Total ($)
                       </label>
                       <input 
                         type="number" 
                         required
                         className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900" 
                         placeholder="ex: 150" 
                         value={formData.totalAmount}
                         onChange={(e) => setFormData({...formData, totalAmount: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                          <DollarSign size={12} /> Acompte Payé ($)
                       </label>
                       <input 
                         type="number" 
                         className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold text-slate-900" 
                         placeholder="ex: 50" 
                         value={formData.paidAmount}
                         onChange={(e) => setFormData({...formData, paidAmount: e.target.value})}
                       />
                    </div>
                 </div>

                 <div className="p-8 bg-slate-50/80 flex gap-4">
                    <button type="button" onClick={() => setShowBookingModal(false)} className="flex-1 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-900 transition-colors">Annuler</button>
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="flex-1 px-6 py-4 bg-[#00d3fa] text-white rounded-[2rem] font-black uppercase tracking-widest text-[10px] hover:shadow-xl hover:shadow-[#00d3fa]/20 active:scale-95 transition-all disabled:opacity-50"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Confirmer la Réservation"}
                    </button>
                 </div>
               </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
