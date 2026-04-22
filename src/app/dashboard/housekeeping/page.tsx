"use client";

import { useEffect, useState } from "react";
import { Sparkles, CheckCircle2, Clock, AlertCircle, Plus, ArrowLeft, Loader2, Bed, User } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";
import HousekeepingTaskModal from "@/components/dashboard/housekeeping/HousekeepingTaskModal";

export default function HousekeepingPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/housekeeping/tasks");
      const data = await res.json();
      if (data.success) {
        setTasks(data.data);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const kpis = {
    todo: (tasks || []).filter(t => t.status === 'PENDING').length,
    inProgress: (tasks || []).filter(t => t.status === 'IN_PROGRESS').length,
    completed: (tasks || []).filter(t => t.status === 'COMPLETED').length
  };

  return (
    <DashboardLayout>
      <div className="w-full h-full flex flex-col p-4 lg:p-8 overflow-y-auto bg-gray-50/50 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="p-3 bg-white rounded-2xl shadow-sm hover:bg-slate-50 transition-all text-slate-400 hover:text-slate-900 group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Housekeeping</h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gestion du nettoyage & propreté</p>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-3 hover:bg-slate-800 shadow-lg active:scale-95 transition-all"
          >
            <Plus size={18} />
            Assigner une Tâche
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
                <Clock size={24} />
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">À faire</p>
                <p className="text-2xl font-black text-slate-900">{kpis.todo}</p>
             </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Clock size={24} />
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">En cours</p>
                <p className="text-2xl font-black text-slate-900">{kpis.inProgress}</p>
             </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600">
                <CheckCircle2 size={24} />
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Terminés</p>
                <p className="text-2xl font-black text-slate-900">{kpis.completed}</p>
             </div>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex-1 flex flex-col min-h-[400px]">
           <div className="p-6 border-b border-gray-50 bg-slate-50/50 flex justify-between items-center">
              <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Planning du jour</h2>
              {loading && <Loader2 className="animate-spin text-slate-400" size={16} />}
           </div>
           
           {loading ? (
             <div className="flex-1 flex flex-col items-center justify-center p-12">
                <Loader2 className="animate-spin mb-4 text-slate-900" size={40} />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mise à jour du planning...</p>
             </div>
           ) : (tasks || []).length > 0 ? (
             <div className="divide-y divide-gray-50 overflow-y-auto max-h-[500px]">
                {(tasks || []).map((task) => (
                  <div key={task.id} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors cursor-pointer group">
                     <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-slate-950 text-white flex flex-col items-center justify-center font-black group-hover:bg-slate-900 transition-colors">
                           <span className="text-[8px] uppercase tracking-tighter opacity-50">Room</span>
                           <span className="text-lg leading-none">{task.room?.number}</span>
                        </div>
                        <div>
                           <div className="flex items-center gap-2">
                              <p className="text-sm font-black text-slate-900 uppercase">{task.type}</p>
                              {task.priority === 'HIGH' && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" title="Haute Priorité" />}
                           </div>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                              <User size={10} /> {task.assignedTo?.name || "Non assigné"}
                           </p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                           <p className="text-[10px] font-black text-slate-900 uppercase tracking-tighter">
                              {new Date(task.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                           </p>
                           <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Assigné à</p>
                        </div>
                        <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter ${
                          task.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                          task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                        }`}>
                          {task.status === 'COMPLETED' ? 'Terminé' : task.status === 'IN_PROGRESS' ? 'En cours' : 'En attente'}
                        </span>
                     </div>
                  </div>
                ))}
             </div>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mb-4 shadow-inner">
                   <Sparkles size={40} />
                </div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Tout est propre !</h3>
                <p className="text-sm text-slate-400 max-w-xs mt-1 font-medium">Aucune tâche de nettoyage n&apos;est planifiée pour le moment.</p>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="mt-8 px-8 py-4 bg-slate-950 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-900 shadow-xl active:scale-95 transition-all border border-white/10"
                >
                   Assigner une tâche
                </button>
             </div>
           )}
        </div>

        <HousekeepingTaskModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchTasks}
        />
      </div>
    </DashboardLayout>
  );
}
