"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { TrendingUp, Plus, ShieldAlert, BarChart3, ArrowLeft, Loader2, Play } from "lucide-react";
import Link from "next/link";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { showToast } from "@/components/ui/Toast";
import YieldRuleModal from "@/components/dashboard/yield/YieldRuleModal";

export default function YieldManagementPage() {
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      const res = await fetch("/api/yield/rules");
      const data = await res.json();
      if (data.success) {
        setRules(data.data);
      }
    } catch (error) {
      console.error("Error fetching rules:", error);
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
              <h1 className="text-2xl font-black text-[var(--color-text-primary)] tracking-tight">Yield Management (5⭐)</h1>
              <p className="text-sm font-medium text-[var(--color-text-muted)]">Tarification dynamique et optimisation des revenus.</p>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[var(--color-warning)] text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:shadow-premium hover:bg-[var(--color-warning-dark)] transition-all active:scale-95"
          >
            <Plus size={18} />
            Nouvelle Règle
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <KpiCard
             title="Occupation Actuelle"
             value="0%"
             icon={<BarChart3 size={20} />}
             color="bg-blue-500/10 text-blue-500 border-blue-500/20"
             footer="Calculé sur 24h"
           />
           <KpiCard
             title="Prix Moyen (ADR)"
             value="0 USD"
             icon={<TrendingUp size={20} />}
             color="bg-green-500/10 text-green-500 border-green-500/20"
             footer="Objectif : +5% ce mois"
           />
           <KpiCard
             title="Règles Actives"
             value={rules.length}
             icon={<ShieldAlert size={20} />}
             color="bg-orange-500/10 text-orange-500 border-orange-500/20"
             footer="Optimisation en cours"
           />
        </div>

        {/* Main Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           
           {/* Rules List */}
           <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2">
                 <span className="w-1.5 h-6 bg-[var(--color-warning)] rounded-full"></span>
                 <h2 className="text-lg font-bold text-[var(--color-text-primary)]">Règles de Tarification</h2>
              </div>

              <div className="bg-[var(--color-bg-primary)] rounded-3xl border border-[var(--color-border-light)] shadow-premium overflow-hidden">
                 {loading ? (
                    <div className="p-20 flex flex-col items-center justify-center text-[var(--color-text-muted)]">
                       <Loader2 className="animate-spin mb-4" size={40} />
                       <p className="font-bold uppercase tracking-widest text-xs">Chargement des règles...</p>
                    </div>
                 ) : rules.length > 0 ? (
                    <table className="w-full text-left">
                       <thead>
                          <tr className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest border-b border-[var(--color-border-light)]">
                             <th className="px-8 py-4">Règle</th>
                             <th className="px-6 py-4">Trigger (Occupation)</th>
                             <th className="px-6 py-4 text-center">Ajustement</th>
                             <th className="px-8 py-4 text-right">Statut</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-[var(--color-border-light)]">
                          {rules.map((rule) => (
                             <tr key={rule.id} className="group hover:bg-[var(--color-bg-hover)] transition-colors">
                                <td className="px-8 py-5">
                                   <p className="text-sm font-black text-[var(--color-text-primary)]">{rule.name}</p>
                                   <p className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-tighter">
                                      {rule.roomCategoryId || "Toutes les catégories"}
                                   </p>
                                </td>
                                <td className="px-6 py-5">
                                   <span className="text-sm font-bold text-[var(--color-text-secondary)]">Si {">"} {rule.minOccupancy}%</span>
                                </td>
                                <td className="px-6 py-5 text-center">
                                   <span className={`px-3 py-1 rounded-lg text-xs font-black ${
                                      rule.priceAdjustment > 0 ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10'
                                   }`}>
                                      {rule.priceAdjustment > 0 ? '+' : ''}{rule.priceAdjustment}
                                      {rule.adjustmentType === 'PERCENTAGE' ? '%' : ' USD'}
                                   </span>
                                </td>
                                <td className="px-8 py-5 text-right">
                                   <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                                      rule.isActive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                                   }`}>
                                      <div className={`w-1.5 h-1.5 rounded-full ${rule.isActive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                                      {rule.isActive ? 'Actif' : 'Inactif'}
                                   </div>
                                </td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 ) : (
                    <div className="p-12 flex flex-col items-center justify-center text-center">
                       <div className="w-20 h-20 bg-[var(--color-bg-tertiary)] rounded-[2rem] flex items-center justify-center text-[var(--color-text-muted)] mb-4">
                          <TrendingUp size={40} />
                       </div>
                       <h3 className="text-lg font-black text-[var(--color-text-primary)] uppercase tracking-tighter">Aucune règle définie</h3>
                       <p className="text-sm text-[var(--color-text-muted)] max-w-xs mt-1 font-medium">Maximisez votre RevPAR en ajoutant des règles de tarification automatique.</p>
                       <button className="mt-6 px-6 py-3 bg-[var(--color-text-primary)] text-[var(--color-bg-primary)] rounded-2xl font-black uppercase tracking-widest text-[10px] hover:shadow-premium active:scale-95 transition-all">
                          Créer ma première règle
                       </button>
                    </div>
                 )}
              </div>
           </div>

           {/* Smart Suggestions */}
           <div className="space-y-6">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-premium relative overflow-hidden">
                 <div className="relative z-10">
                    <h3 className="text-lg font-black uppercase tracking-tighter mb-2 flex items-center gap-2">
                       <Play size={20} fill="currentColor" />
                       Mode Auto-Pilote
                    </h3>
                    <p className="text-sm text-indigo-100 font-medium mb-6">
                       Laissez l'IA Hôtelix ajuster vos prix en temps réel selon la demande du marché local et vos événements.
                    </p>
                    <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-50 transition-colors shadow-lg">
                       Activer Auto-Pilot
                    </button>
                 </div>
                 {/* Decorative element */}
                 <div className="absolute -right-4 -bottom-4 opacity-10">
                    <TrendingUp size={120} />
                 </div>
              </div>

              <div className="bg-[var(--color-bg-primary)] rounded-3xl border border-[var(--color-border-light)] p-6 shadow-premium">
                 <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-tighter mb-4">Recommandations</h3>
                 <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)]">
                       <p className="text-xs font-bold text-[var(--color-text-primary)] mb-1">Forte demande détectée</p>
                       <p className="text-[10px] text-[var(--color-text-muted)] mb-3">L'occupation prévue pour samedi est de 95%.</p>
                       <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-green-500 uppercase">+15% conseillé</span>
                          <button className="text-[10px] font-black uppercase text-indigo-500 hover:underline">Appliquer</button>
                       </div>
                    </div>
                 </div>
              </div>
           </div>

        </div>

        <YieldRuleModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={fetchRules} 
        />
      </div>
    </DashboardLayout>
  );
}
