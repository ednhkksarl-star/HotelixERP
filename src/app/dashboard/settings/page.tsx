"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { ExchangeRateCard } from "@/components/settings/ExchangeRateCard";
import { AccountSettingsCard } from "@/components/settings/AccountSettingsCard";
import { Settings, Tag, ChevronRight, Building2, CreditCard, Bell, ShieldCheck, Globe, Database, X, Save, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState("general");
    const [showHotelModal, setShowHotelModal] = useState(false);

    return (
        <DashboardLayout>
            <div className="w-full h-full flex flex-col overflow-y-auto bg-gray-50/50">
                <div className="p-8 lg:p-12">
                    <div className="max-w-6xl mx-auto space-y-10">
                        {/* Header */}
                        <div className="flex justify-between items-end border-b border-gray-100 pb-8">
                            <div className="flex items-center gap-6">
                                <Link href="/dashboard" className="p-4 bg-white rounded-3xl shadow-sm hover:bg-slate-50 transition-all text-slate-400 hover:text-slate-900 group border border-gray-100">
                                    <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                                </Link>
                                <div>
                                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Configuration</h1>
                                    <p className="text-sm font-medium text-slate-400 mt-1">Personnalisez votre ERP selon vos besoins.</p>
                                </div>
                            </div>
                            <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
                               <button 
                                 onClick={() => setActiveTab("general")}
                                 className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'general' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900'}`}
                               >Général</button>
                               <button 
                                 onClick={() => setActiveTab("advanced")}
                                 className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'advanced' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900'}`}
                               >Avancé</button>
                            </div>
                        </div>

                        {activeTab === "general" ? (
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                              {/* Left: Main Settings */}
                              <div className="lg:col-span-8 space-y-8">
                                  {/* Hotel Info Card */}
                                  <div 
                                    onClick={() => setShowHotelModal(true)}
                                    className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
                                  >
                                      <div className="flex justify-between items-start">
                                          <div className="flex items-center gap-6">
                                              <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center text-[#00d3fa] group-hover:scale-110 transition-transform">
                                                  <Building2 size={32} />
                                              </div>
                                              <div>
                                                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Identité de l&apos;Hôtel</h3>
                                                  <p className="text-sm text-slate-400 font-medium">Nom, adresse, contacts et logo officiel.</p>
                                              </div>
                                          </div>
                                          <ChevronRight className="text-slate-200 group-hover:text-slate-900 transition-colors" />
                                      </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                      <Link href="/dashboard/settings/categories" className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-lg transition-all group">
                                          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500 mb-4 group-hover:bg-blue-500 group-hover:text-white transition-all">
                                              <Tag size={24} />
                                          </div>
                                          <h4 className="font-black text-slate-900 uppercase tracking-tighter">Menu & Stocks</h4>
                                          <p className="text-xs text-slate-400 mt-1">Catégories de produits et services.</p>
                                      </Link>
                                      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-lg transition-all group cursor-pointer">
                                          <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 mb-4 group-hover:bg-orange-500 group-hover:text-white transition-all">
                                              <CreditCard size={24} />
                                          </div>
                                          <h4 className="font-black text-slate-900 uppercase tracking-tighter">Modes de Paiement</h4>
                                          <p className="text-xs text-slate-400 mt-1">Mobile money, cartes et espèces.</p>
                                      </div>
                                  </div>

                                  <AccountSettingsCard />
                              </div>

                              {/* Right: Finance & System */}
                              <div className="lg:col-span-4 space-y-8">
                                  <section>
                                      <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-2">Économie</h2>
                                      <ExchangeRateCard />
                                  </section>

                                  <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden group">
                                      <div className="relative z-10">
                                          <h4 className="font-black text-lg tracking-tight mb-2">Support Premium</h4>
                                          <p className="text-slate-400 text-xs font-medium leading-relaxed">Une question ? Notre équipe technique est disponible 24/7 pour vous accompagner.</p>
                                          <button className="mt-6 w-full py-3 bg-[#00d3fa] text-slate-900 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform">Contacter</button>
                                      </div>
                                      <Globe className="absolute -bottom-10 -right-10 text-white/5 w-40 h-40 group-hover:rotate-12 transition-transform" />
                                  </div>
                              </div>
                          </div>
                        ) : (
                          <div className="max-w-3xl space-y-6">
                             <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                                <div className="flex items-center gap-4">
                                   <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-500">
                                      <ShieldCheck size={24} />
                                   </div>
                                   <div>
                                      <h3 className="font-black text-slate-900">Sécurité & Accès</h3>
                                      <p className="text-xs text-slate-400">Gérez les permissions et les logs système.</p>
                                   </div>
                                </div>
                                <div className="pt-4 border-t border-gray-50 space-y-4">
                                   <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                                      <div className="flex items-center gap-3">
                                         <Database size={18} className="text-slate-400" />
                                         <span className="text-sm font-bold text-slate-700">Backup Automatique</span>
                                      </div>
                                      <div className="w-12 h-6 bg-green-500 rounded-full relative p-1 cursor-pointer">
                                         <div className="w-4 h-4 bg-white rounded-full absolute right-1 shadow-sm" />
                                      </div>
                                   </div>
                                </div>
                             </div>
                          </div>
                        )}
                    </div>
                </div>

                {/* Hotel Identity Modal */}
                {showHotelModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                       <div className="p-8 border-b border-gray-50 flex justify-between items-center">
                          <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Identité de l&apos;Hôtel</h2>
                          <button onClick={() => setShowHotelModal(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                             <X size={24} className="text-slate-400" />
                          </button>
                       </div>
                       <div className="p-8 space-y-6">
                          <div className="grid grid-cols-2 gap-6">
                             <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom de l&apos;établissement</label>
                                <input type="text" className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-[#00d3fa]/10 transition-all" defaultValue="HÔTELIX LUXE" />
                             </div>
                             <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Slogan</label>
                                <input type="text" className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-[#00d3fa]/10 transition-all" defaultValue="L'excellence hôtelière" />
                             </div>
                             <div className="col-span-2 space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Adresse Physique</label>
                                <input type="text" className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-[#00d3fa]/10 transition-all" defaultValue="10, ByPass, Selembao, Kinshasa" />
                             </div>
                          </div>
                       </div>
                       <div className="p-8 bg-slate-50 flex gap-4">
                          <button onClick={() => setShowHotelModal(false)} className="flex-1 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-xs text-slate-400 hover:text-slate-900 transition-colors">Fermer</button>
                          <button className="flex-1 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:shadow-lg transition-all">
                             <Save size={18} />
                             Sauvegarder
                          </button>
                       </div>
                    </div>
                  </div>
                )}
            </div>
        </DashboardLayout>
    );
}
