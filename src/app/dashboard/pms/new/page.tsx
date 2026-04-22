"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { ArrowLeft, User, Calendar, Bed, CreditCard, Save } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function NewReservationPage() {
  return (
    <DashboardLayout>
      <div className="w-full h-full flex flex-col p-4 lg:p-8 overflow-y-auto bg-gray-50/50 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/pms" className="p-3 bg-white rounded-2xl shadow-sm hover:bg-slate-50 transition-all text-slate-400 hover:text-slate-900">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Nouvelle Réservation</h1>
            <p className="text-sm font-medium text-slate-400">Enregistrez une nouvelle arrivée dans l'établissement.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Guest Info */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <User size={20} />
                </div>
                <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Information Client</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom Complet</label>
                  <input type="text" className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all" placeholder="Nom du client..." />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Téléphone</label>
                  <input type="tel" className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all" placeholder="+243..." />
                </div>
              </div>
            </div>

            {/* Stay Info */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
                  <Calendar size={20} />
                </div>
                <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Détails du Séjour</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date d'Arrivée</label>
                  <input type="date" className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date de Départ</label>
                  <input type="date" className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all" />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Chambre</label>
                  <select className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all appearance-none">
                    <option>Sélectionnez une chambre disponible...</option>
                    <option>101 - Standard King ($85)</option>
                    <option>204 - Deluxe Suite ($150)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white space-y-6 shadow-xl relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white/40 mb-6">Récapitulatif</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white/60 text-xs font-bold">Prix / Nuit</span>
                    <span className="font-black">$0.00</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/60 text-xs font-bold">Nuits</span>
                    <span className="font-black">0</span>
                  </div>
                  <div className="h-[1px] bg-white/10 my-4" />
                  <div className="flex justify-between items-end">
                    <span className="text-white/60 text-xs font-bold">TOTAL</span>
                    <span className="text-3xl font-black text-[#00d3fa] tracking-tighter">$0.00</span>
                  </div>
                </div>
                <button className="w-full mt-10 py-4 bg-[#ff4900] text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:shadow-lg hover:shadow-[#ff4900]/20 active:scale-95 transition-all flex items-center justify-center gap-3">
                  <Save size={18} />
                  Confirmer la réservation
                </button>
              </div>
              <Bed className="absolute -bottom-10 -right-10 text-white/5 w-48 h-48 rotate-12" />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
