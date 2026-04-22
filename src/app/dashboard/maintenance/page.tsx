"use client";

import { Wrench, Plus, Search, AlertCircle, Clock, CheckCircle2, ArrowLeft } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";

export default function MaintenancePage() {
  const tickets = [
    { title: "Fuite lavabo", room: "102", priority: "HIGH", status: "OPEN", date: "Il y a 2h" },
    { title: "Ampoule grillée", room: "Lobby", priority: "LOW", status: "IN_PROGRESS", date: "Hier" },
  ];

  return (
    <DashboardLayout>
      <div className="w-full h-full flex flex-col p-4 lg:p-8 overflow-y-auto bg-gray-50/50 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-3 bg-white rounded-2xl shadow-sm hover:bg-slate-50 transition-all text-slate-400 hover:text-slate-900 group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">Maintenance</h1>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-md transition-all font-medium text-sm">
            <Plus size={18} />
            Nouveau Ticket
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
             <div className="flex items-center gap-3 text-red-600 mb-2">
                <AlertCircle size={20} />
                <span className="text-xs font-bold uppercase tracking-widest">Urgent</span>
             </div>
             <p className="text-3xl font-black text-slate-900">3</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
             <div className="flex items-center gap-3 text-blue-600 mb-2">
                <Clock size={20} />
                <span className="text-xs font-bold uppercase tracking-widest">En cours</span>
             </div>
             <p className="text-3xl font-black text-slate-900">7</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
             <div className="flex items-center gap-3 text-green-600 mb-2">
                <CheckCircle2 size={20} />
                <span className="text-xs font-bold uppercase tracking-widest">Résolus</span>
             </div>
             <p className="text-3xl font-black text-slate-900">24</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
           <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <h2 className="font-bold text-xs uppercase tracking-widest text-slate-700">Tickets actifs</h2>
              <Search size={16} className="text-slate-400" />
           </div>
           <div className="divide-y divide-gray-50">
              {tickets.map((ticket, i) => (
                <div key={i} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer">
                   <div className="flex items-center gap-4">
                      <div className={`w-2 h-10 rounded-full ${ticket.priority === 'HIGH' ? 'bg-red-500' : 'bg-blue-500'}`} />
                      <div>
                         <p className="text-sm font-bold text-slate-900">{ticket.title}</p>
                         <p className="text-xs text-slate-400">Chambre {ticket.room} • {ticket.date}</p>
                      </div>
                   </div>
                   <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                     ticket.status === 'OPEN' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                   }`}>
                     {ticket.status === 'OPEN' ? 'Ouvert' : 'En cours'}
                   </span>
                </div>
              ))}
           </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
