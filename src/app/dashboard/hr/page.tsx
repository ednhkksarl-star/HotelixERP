"use client";

import { Briefcase, Calendar, UserPlus, Users, Search, Filter, MoreVertical, Mail, Phone, MapPin, DollarSign, CheckCircle2, Clock, XCircle, Plus, X, ArrowLeft, Loader2 } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { showToast } from "@/components/ui/Toast";

export default function HrPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "ADMINISTRATION",
    role: "RECEPTIONIST",
    baseSalary: ""
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success) {
        setEmployees(data.data.map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          dept: u.department || "N/A",
          role: u.role,
          status: u.status,
          salary: Number(u.baseSalary || 0),
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=random`
        })));
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
      showToast("Erreur lors du chargement des employés", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          password: "DefaultPassword123!", // You might want a better strategy
          status: "ACTIVE"
        })
      });
      
      const data = await res.json();
      if (data.success) {
        showToast("Employé ajouté avec succès", "success");
        setShowAddModal(false);
        setFormData({ name: "", email: "", department: "ADMINISTRATION", role: "RECEPTIONIST", baseSalary: "" });
        fetchEmployees();
      } else {
        showToast(data.error || "Erreur lors de l'ajout", "error");
      }
    } catch (error) {
      showToast("Erreur réseau", "error");
    } finally {
      setSubmitting(false);
    }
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
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Ressources Humaines</h1>
              <p className="text-sm font-medium text-slate-400">Gérez vos équipes, contrats et paie.</p>
            </div>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
          >
            <UserPlus size={18} />
            Ajouter Employé
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Effectif</p>
              <p className="text-3xl font-black text-slate-900">{employees.length}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Présents</p>
              <div className="flex items-center gap-2">
                 <span className="text-3xl font-black text-green-600">{employees.filter(e => e.status === 'ACTIVE').length}</span>
                 <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              </div>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">En Congé</p>
              <p className="text-3xl font-black text-orange-500">{employees.filter(e => e.status !== 'ACTIVE').length}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Masse Salariale</p>
              <p className="text-3xl font-black text-slate-900">${employees.reduce((acc, emp) => acc + Number(emp.salary || 0), 0).toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex-1 min-h-[400px] flex flex-col">
           <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                 <button className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest">Tous</button>
                 <button className="px-4 py-2 rounded-xl bg-gray-50 text-slate-400 text-xs font-black uppercase tracking-widest hover:bg-gray-100 transition-colors">Départements</button>
              </div>
              <div className="relative">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                 <input 
                   type="text" 
                   placeholder="Rechercher un employé..." 
                   className="pl-12 pr-4 py-3 bg-slate-50 border-transparent rounded-2xl text-sm w-full md:w-80 focus:bg-white focus:ring-2 focus:ring-[#00d3fa]/10 transition-all outline-none"
                 />
              </div>
           </div>

           {loading ? (
             <div className="flex-1 flex flex-col items-center justify-center p-12">
                <Loader2 className="animate-spin text-slate-900 mb-4" size={40} />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Chargement des équipes...</p>
             </div>
           ) : employees.length > 0 ? (
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead>
                      <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-gray-50">
                         <th className="px-8 py-4">Employé</th>
                         <th className="px-6 py-4">Département / Poste</th>
                         <th className="px-6 py-4">Statut</th>
                         <th className="px-6 py-4 text-center">Salaire</th>
                         <th className="px-8 py-4 text-right">Actions</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                      {employees.map((emp, i) => (
                        <tr 
                          key={i} 
                          className="group hover:bg-gray-50/50 transition-colors cursor-pointer"
                          onClick={() => setSelectedEmployee(emp)}
                        >
                           <td className="px-8 py-5">
                              <div className="flex items-center gap-3">
                                 <div className="relative w-10 h-10 rounded-2xl overflow-hidden bg-slate-100">
                                    <Image src={emp.avatar} alt={emp.name} fill className="object-cover" />
                                 </div>
                                 <div>
                                    <p className="text-sm font-black text-slate-900">{emp.name}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{emp.id}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-5">
                              <div>
                                 <p className="text-sm font-bold text-slate-700">{emp.dept}</p>
                                 <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{emp.role}</p>
                              </div>
                           </td>
                           <td className="px-6 py-5">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                                emp.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                              }`}>
                                 {emp.status === 'ACTIVE' ? 'Actif' : 'En Congé'}
                              </span>
                           </td>
                           <td className="px-6 py-5 text-center font-black text-sm text-slate-900">
                              ${Number(emp.salary).toLocaleString()}
                           </td>
                           <td className="px-8 py-5 text-right">
                              <button className="p-2 text-slate-300 hover:text-slate-900 transition-colors">
                                 <MoreVertical size={18} />
                              </button>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mb-4">
                   <Users size={40} />
                </div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Aucun employé</h3>
                <p className="text-sm text-slate-400 max-w-xs mt-1 font-medium">Commencez par ajouter les membres de votre équipe pour gérer leurs contrats et la paie.</p>
                <button 
                  onClick={() => setShowAddModal(true)}
                  className="mt-6 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:shadow-lg active:scale-95 transition-all"
                >
                   Ajouter mon premier employé
                </button>
             </div>
           )}
        </div>

        {/* Add Employee Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
               <form onSubmit={handleAddEmployee}>
                 <div className="p-8 border-b border-gray-50 flex justify-between items-center">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Nouvel Employé</h2>
                    <button type="button" onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                       <X size={24} className="text-slate-400" />
                    </button>
                 </div>
                 <div className="p-8 grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom Complet</label>
                       <input 
                        type="text" 
                        required
                        className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all" 
                        placeholder="ex: Marc Kasongo" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                       <input 
                        type="email" 
                        required
                        className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all" 
                        placeholder="ex: marc@hotelix.com" 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Département</label>
                       <select 
                        required
                        className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all appearance-none"
                        value={formData.department}
                        onChange={(e) => setFormData({...formData, department: e.target.value})}
                       >
                          <option value="ADMINISTRATION">Administration</option>
                          <option value="RECEPTION">Réception</option>
                          <option value="RESTAURANT">Restaurant</option>
                          <option value="KITCHEN">Cuisine</option>
                          <option value="HOUSEKEEPING">Housekeeping</option>
                          <option value="MAINTENANCE">Maintenance</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rôle</label>
                       <select 
                        required
                        className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all appearance-none"
                        value={formData.role}
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                       >
                          <option value="RECEPTIONIST">Réceptionniste</option>
                          <option value="WAITER">Serveur</option>
                          <option value="CHEF">Chef</option>
                          <option value="HOUSEKEEPING">Housekeeper</option>
                          <option value="TECHNICIAN">Technicien</option>
                          <option value="ACCOUNTANT">Comptable</option>
                          <option value="MANAGER">Manager</option>
                          <option value="ADMIN">Admin</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Salaire de Base ($)</label>
                       <input 
                        type="number" 
                        required
                        className="w-full px-5 py-3 bg-slate-50 border-transparent rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/10 transition-all" 
                        placeholder="ex: 1200" 
                        value={formData.baseSalary}
                        onChange={(e) => setFormData({...formData, baseSalary: e.target.value})}
                       />
                    </div>
                 </div>
                 <div className="p-8 bg-slate-50 flex gap-4">
                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-xs text-slate-400 hover:text-slate-900 transition-colors">Annuler</button>
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="flex-1 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:shadow-lg active:scale-95 transition-all disabled:opacity-50"
                    >
                      {submitting ? <Loader2 size={16} className="animate-spin mx-auto" /> : "Enregistrer"}
                    </button>
                 </div>
               </form>
            </div>
          </div>
        )}

        {/* Details Modal */}
        {selectedEmployee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden">
               <div className="relative h-32 bg-slate-900">
                  <button onClick={() => setSelectedEmployee(null)} className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors">
                     <X size={20} />
                  </button>
                  <div className="absolute -bottom-10 left-8 p-1 bg-white rounded-3xl">
                     <div className="relative w-24 h-24 rounded-[1.5rem] overflow-hidden">
                        <Image src={selectedEmployee.avatar} alt={selectedEmployee.name} fill className="object-cover" />
                     </div>
                  </div>
               </div>
               <div className="pt-16 p-8 space-y-6">
                  <div>
                     <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedEmployee.name}</h2>
                     <p className="text-xs font-black text-blue-500 uppercase tracking-widest">{selectedEmployee.role} • {selectedEmployee.dept}</p>
                  </div>
                  <div className="space-y-3">
                     <div className="flex items-center gap-4 text-slate-500">
                        <Mail size={18} />
                        <span className="text-sm font-bold">{selectedEmployee.email}</span>
                     </div>
                     <div className="items-center flex gap-4 text-slate-500">
                        <Phone size={18} />
                        <span className="text-sm font-bold">{selectedEmployee.phone}</span>
                     </div>
                     <div className="flex items-center gap-4 text-slate-500">
                        <DollarSign size={18} />
                        <span className="text-sm font-bold">${Number(selectedEmployee.salary).toLocaleString()} / mois</span>
                     </div>
                  </div>
                  <div className="pt-4 flex gap-3">
                     <button className="flex-1 px-4 py-3 bg-slate-100 text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all">Contrat</button>
                     <button className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:shadow-lg transition-all">Paiement</button>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
