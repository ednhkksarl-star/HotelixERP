"use client";

import { useState, useEffect } from "react";
import { DollarSign, FileText, PieChart, TrendingUp, Calendar, ArrowUpRight, ArrowDownRight, ArrowLeft, Loader2 } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";

interface FinanceStats {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  revenueBySource: { source: string; amount: number }[];
  profitabilityByRoom: { category: string; revenue: number; occupancy: number }[];
}

export default function FinancePage() {
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/finance/stats");
      const data = await res.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch finance stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReports = () => {
    alert("Fonctionnalité 'Rapports Financiers' à venir");
  };

  const handleClosing = () => {
    alert("Fonctionnalité 'Clôture Comptable' à venir");
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="w-full h-full flex items-center justify-center bg-gray-50/50">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-slate-400" size={48} />
            <p className="text-slate-400 font-bold animate-pulse uppercase tracking-widest text-[10px]">Chargement des données financières...</p>
          </div>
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
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Finance & Contrôle</h1>
              <p className="text-sm font-medium text-slate-400">Analyse de la rentabilité et gestion des flux de trésorerie.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={handleReports}
              className="bg-white text-slate-900 border border-slate-200 px-4 py-2 rounded-2xl font-bold text-xs flex items-center gap-2 hover:bg-slate-50 transition-all active:scale-95"
            >
              <FileText size={18} />
              Rapports
            </button>
            <button 
              onClick={handleClosing}
              className="bg-slate-900 text-white px-4 py-2 rounded-2xl font-bold text-xs flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 shadow-lg"
            >
              <DollarSign size={18} />
              Clôture
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                  <TrendingUp size={64} className="text-green-600" />
               </div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Revenus (Mois)</p>
               <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-slate-900">${stats?.totalRevenue.toLocaleString() || 0}</span>
               </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                  <PieChart size={64} className="text-orange-600" />
               </div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Dépenses (Mois)</p>
               <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-slate-900">${stats?.totalExpenses.toLocaleString() || 0}</span>
               </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm relative overflow-hidden group bg-gradient-to-br from-blue-600 to-blue-700 text-white border-none shadow-lg shadow-blue-600/20">
               <div className="absolute top-0 right-0 p-4 opacity-20">
                  <DollarSign size={64} />
               </div>
               <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-1">Bénéfice Net</p>
               <p className="text-3xl font-black">${stats?.netProfit.toLocaleString() || 0}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
           <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col group">
               <div className="flex items-center gap-4 mb-6">
                 <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-[#00d3fa] transition-colors">
                    <PieChart size={24} />
                 </div>
                 <div>
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter">Revenus par source</h3>
                    <p className="text-xs text-slate-400">Répartition entre les chambres et l'Horeca.</p>
                 </div>
               </div>
               <div className="space-y-4">
                 {stats?.revenueBySource.map((source, idx) => (
                   <div key={idx} className="space-y-2">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-600">{source.source}</span>
                        <span className="text-slate-900">${source.amount.toLocaleString()}</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#00d3fa] rounded-full transition-all duration-1000"
                          style={{ width: `${stats.totalRevenue > 0 ? (source.amount / stats.totalRevenue) * 100 : 0}%` }}
                        ></div>
                      </div>
                   </div>
                 ))}
               </div>
           </div>
           <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col group">
               <div className="flex items-center gap-4 mb-6">
                 <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-blue-600 transition-colors">
                    <TrendingUp size={24} />
                 </div>
                 <div>
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter">Rentabilité par catégorie</h3>
                    <p className="text-xs text-slate-400">Analyse de la performance par type de chambre.</p>
                 </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                 {stats?.profitabilityByRoom.map((cat, idx) => (
                   <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-slate-200 transition-all">
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{cat.category}</p>
                      <p className="text-lg font-black text-slate-900 mb-2">${cat.revenue.toLocaleString()}</p>
                      <div className="flex items-center gap-2">
                         <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${cat.occupancy}%` }}></div>
                         </div>
                         <span className="text-[10px] font-bold text-slate-600">{cat.occupancy}% occ.</span>
                      </div>
                   </div>
                 ))}
               </div>
           </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

