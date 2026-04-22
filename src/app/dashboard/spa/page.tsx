"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Sparkles, Calendar, Plus, User, ArrowLeft, Loader2, Clock, DollarSign } from "lucide-react";
import Link from "next/link";
import { KpiCard } from "@/components/dashboard/KpiCard";
import SpaBookingModal from "@/components/dashboard/spa/SpaBookingModal";

export default function SpaPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingsCount, setBookingsCount] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [servicesRes, bookingsRes] = await Promise.all([
        fetch("/api/spa/services"),
        fetch("/api/spa/bookings")
      ]);
      
      const servicesData = await servicesRes.json();
      const bookingsData = await bookingsRes.json();

      if (servicesData.success) setServices(servicesData.data);
      if (bookingsData.success) setBookingsCount(bookingsData.data.length);
    } catch (error) {
      console.error("Error fetching SPA data:", error);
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
              <h1 className="text-2xl font-black text-[var(--color-text-primary)] tracking-tight">Spa & Wellness (5⭐)</h1>
              <p className="text-sm font-medium text-[var(--color-text-muted)]">Détente, soins et bien-être.</p>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[var(--color-warning)] text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:shadow-premium hover:bg-[var(--color-warning-dark)] transition-all active:scale-95"
          >
            <Plus size={18} />
            Nouvelle Réservation
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
           <KpiCard
             title="Rendez-vous"
             value={bookingsCount}
             icon={<Calendar size={20} />}
             color="bg-blue-500/10 text-blue-500 border-blue-500/20"
             footer="Ce jour"
           />
           <KpiCard
             title="Services"
             value={services.length}
             icon={<Sparkles size={20} />}
             color="bg-purple-500/10 text-purple-500 border-purple-500/20"
             footer="Catalogue"
           />
           <KpiCard
             title="Thérapeutes Actifs"
             value="0"
             icon={<User size={20} />}
             color="bg-green-500/10 text-green-500 border-green-500/20"
             footer="Assignés"
           />
           <KpiCard
             title="Chiffre d'Affaire"
             value="0 USD"
             icon={<DollarSign size={20} />}
             color="bg-orange-500/10 text-orange-500 border-orange-500/20"
             footer="Revenue Wellness"
           />
        </div>

        {/* Services Grid */}
        <div className="space-y-4">
           <div className="flex items-center gap-2">
              <span className="w-1.5 h-6 bg-[var(--color-warning)] rounded-full"></span>
              <h2 className="text-lg font-bold text-[var(--color-text-primary)]">Services & Soins</h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                 [1, 2, 3].map(i => (
                    <div key={i} className="h-48 bg-[var(--color-bg-primary)] rounded-3xl border border-[var(--color-border-light)] animate-pulse" />
                 ))
              ) : services.map(service => (
                 <div key={service.id} className="bg-[var(--color-bg-primary)] rounded-3xl border border-[var(--color-border-light)] shadow-premium p-6 group hover:scale-[1.02] transition-all duration-300 relative overflow-hidden">
                    <div className="relative z-10">
                       <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-black text-[var(--color-text-primary)]">{service.name}</h3>
                          <span className="text-[var(--color-warning)] p-2 bg-[var(--color-bg-tertiary)] rounded-xl">
                             <Sparkles size={20} />
                          </span>
                       </div>

                       <div className="space-y-2 mb-6 text-sm font-medium text-[var(--color-text-muted)]">
                          <div className="flex items-center gap-2">
                             <Clock size={16} />
                             {service.duration} minutes
                          </div>
                          <div className="flex items-center gap-2 text-[var(--color-text-primary)] font-black">
                             <DollarSign size={16} />
                             {service.price} USD
                          </div>
                       </div>

                       <button className="w-full py-3 bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-[var(--color-warning)] hover:text-white transition-all">
                          Réserver ce soin
                       </button>
                    </div>
                    {/* Background decoration */}
                    <div className="absolute -right-4 -bottom-4 opacity-[0.03] text-[var(--color-text-primary)]">
                       <Sparkles size={120} />
                    </div>
                 </div>
              ))}
           </div>
        </div>

        <SpaBookingModal 
           isOpen={isModalOpen} 
           onClose={() => setIsModalOpen(false)} 
           onSuccess={fetchData} 
        />
      </div>
    </DashboardLayout>
  );
}
