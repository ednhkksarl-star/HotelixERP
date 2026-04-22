"use client";

import { Armchair, Box, Scan, Plus, Search, Filter, ArrowLeft, MoreVertical, X, MapPin, Tag, ShieldCheck, AlertCircle, Loader2, Camera } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";
import { useState, useEffect } from "react";
import { showToast } from "@/components/ui/Toast";

export default function AssetsPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [viewMode, setViewMode] = useState("CATEGORIES"); // CATEGORIES or LIST
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    category: "FURNITURE",
    location: "",
    purchaseValue: "",
    purchaseDate: new Date().toISOString().split('T')[0],
    status: "GOOD",
    code: ""
  });

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/assets");
      const data = await res.json();
      if (data.success) {
        setAssets(data.data);
      }
    } catch (error) {
      console.error("Error fetching assets:", error);
      showToast("Erreur lors du chargement des actifs", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (data.success) {
        showToast("Actif ajouté avec succès", "success");
        setShowAddModal(false);
        setFormData({ name: "", category: "FURNITURE", location: "", purchaseValue: "", purchaseDate: new Date().toISOString().split('T')[0], status: "GOOD", code: "" });
        fetchAssets();
      } else {
        showToast(data.error || "Erreur lors de l'ajout", "error");
      }
    } catch (error) {
      showToast("Erreur réseau", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleScanSimulate = () => {
    setShowScanner(true);
    setTimeout(() => {
      setShowScanner(false);
      // Pick a random asset from the list
      if (assets.length > 0) {
        const randomAsset = assets[Math.floor(Math.random() * assets.length)];
        showToast(`Scan terminé : Article reconnu (${randomAsset.code || randomAsset.id})`, "success");
        setSelectedAsset(randomAsset);
      } else {
        showToast("Aucun actif trouvé dans le système", "info");
      }
    }, 2000);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'GOOD': return 'bg-green-100 text-green-700';
      case 'DAMAGED': return 'bg-orange-100 text-orange-700';
      case 'BROKEN': return 'bg-red-100 text-red-700';
      case 'UNDER_REPAIR': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'GOOD': return 'Bon état';
      case 'DAMAGED': return 'Endommagé';
      case 'BROKEN': return 'Cassé';
      case 'UNDER_REPAIR': return 'En réparation';
      case 'MISSING': return 'Manquant';
      default: return status;
    }
  };

  const totalValue = assets.reduce((acc, a) => acc + Number(a.purchaseValue || 0), 0);
  const inRepairCount = assets.filter(a => a.status === 'UNDER_REPAIR').length;
  const furnitureCount = assets.filter(a => a.category === 'FURNITURE').length;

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
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Actifs & Inventaire</h1>
              <p className="text-sm font-medium text-slate-400">Suivi du patrimoine et des équipements de l&apos;hôtel.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={handleScanSimulate}
              className="bg-white text-slate-900 border border-slate-200 px-4 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm"
            >
              <Scan size={16} />
              Scanner
            </button>
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
            >
              <Plus size={16} />
              Ajouter
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Valeur Totale</p>
              <p className="text-2xl font-black text-slate-900">${totalValue.toLocaleString()}</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Articles Mobiliers</p>
              <p className="text-2xl font-black text-slate-900">{furnitureCount}</p>
          </div>
           <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">En Réparation</p>
              <p className="text-2xl font-black text-red-600">{inRepairCount}</p>
          </div>
           <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Conformité</p>
              <p className="text-2xl font-black text-blue-600">92%</p>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden flex-1 flex flex-col min-h-[400px]">
          <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
               <button 
                 onClick={() => setViewMode("CATEGORIES")}
                 className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'CATEGORIES' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-900'}`}
               >Catégories</button>
               <button 
                 onClick={() => setViewMode("LIST")}
                 className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'LIST' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-900'}`}
               >Tous les actifs</button>
            </div>
            <div className="flex items-center gap-2">
               <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input type="text" placeholder="Nom, ID ou Emplacement..." className="pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-2xl text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#00d3fa]/10 w-full md:w-64 transition-all" />
               </div>
               <button className="p-3 bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-900 transition-colors"><Filter size={16}/></button>
            </div>
          </div>

          {assets.length > 0 ? (
            <>
              {viewMode === "CATEGORIES" ? (
                <div className="p-8 grid grid-cols-2 md:grid-cols-5 gap-6">
                    {[
                      { name: 'Meubles', key: 'FURNITURE', icon: <Armchair size={24}/> },
                      { name: 'Électronique', key: 'ELECTRONICS', icon: <Box size={24}/> },
                      { name: 'Linge', key: 'LINEN', icon: <Box size={24}/> },
                      { name: 'Cuisine', key: 'KITCHENWARE', icon: <Box size={24}/> },
                      { name: 'Véhicules', key: 'VEHICLE', icon: <Box size={24}/> }
                    ].map(cat => {
                        const count = assets.filter(a => a.category === cat.key).length;
                        return (
                          <div key={cat.name} className="p-8 bg-slate-50/50 rounded-[2.5rem] border-2 border-transparent hover:border-[#00d3fa]/20 hover:bg-white transition-all cursor-pointer text-center group">
                              <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto mb-4 text-slate-400 group-hover:text-[#00d3fa] group-hover:scale-110 transition-all">
                                {cat.icon}
                              </div>
                              <p className="text-xs font-black text-slate-900 uppercase tracking-tighter mb-1">{cat.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{count} articles</p>
                          </div>
                        );
                    })}
                </div>
              ) : (
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                      <thead>
                         <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-gray-50">
                            <th className="px-8 py-4">Article</th>
                            <th className="px-6 py-4">Catégorie</th>
                            <th className="px-6 py-4">Emplacement</th>
                            <th className="px-6 py-4 text-center">État</th>
                            <th className="px-8 py-4 text-right">Valeur</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                         {assets.map((asset, i) => (
                           <tr 
                             key={i} 
                             className="group hover:bg-gray-50/50 transition-colors cursor-pointer"
                             onClick={() => setSelectedAsset(asset)}
                           >
                              <td className="px-8 py-5">
                                 <div>
                                    <p className="text-sm font-black text-slate-900">{asset.name}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{asset.code || asset.id}</p>
                                 </div>
                              </td>
                              <td className="px-6 py-5">
                                 <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">{asset.category}</span>
                              </td>
                              <td className="px-6 py-5">
                                 <div className="flex items-center gap-2 text-slate-500">
                                    <MapPin size={14} />
                                    <span className="text-xs font-bold">{asset.location || "N/A"}</span>
                                 </div>
                              </td>
                              <td className="px-6 py-5 text-center">
                                 <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${getStatusStyle(asset.status)}`}>
                                    {getStatusLabel(asset.status)}
                                 </span>
                              </td>
                              <td className="px-8 py-5 text-right font-black text-slate-900">
                                 ${Number(asset.purchaseValue || 0).toLocaleString()}
                              </td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-white">
               <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mb-4">
                  <Box size={40} />
               </div>
               <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Aucun actif enregistré</h3>
               <p className="text-sm text-slate-400 max-w-xs mt-1 font-medium">Commencez par inventorier votre mobilier et vos équipements hôteliers.</p>
               <button 
                 onClick={() => setShowAddModal(true)}
                 className="mt-6 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
               >
                  <Plus size={16} />
                  Ajouter mon premier actif
               </button>
            </div>
          )}
        </div>

        {/* Add Asset Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
               <form onSubmit={handleAddAsset}>
                 <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-slate-50/50">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Nouvel Actif</h2>
                    <button type="button" onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
                       <X size={24} className="text-slate-400" />
                    </button>
                 </div>
                 <div className="p-8 grid grid-cols-2 gap-6">
                    <div className="col-span-2 space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nom de l'article</label>
                       <input 
                        type="text" 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold" 
                        placeholder="ex: Téléviseur Samsung 55\" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                       />
                    </div>
                    <div className="col-span-2 space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Code / QR (Optionnel)</label>
                       <div className="flex gap-2">
                          <input 
                           type="text" 
                           className="flex-1 px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold" 
                           placeholder="ex: AST-12345" 
                           value={formData.code}
                           onChange={(e) => setFormData({...formData, code: e.target.value})}
                          />
                          <button 
                            type="button"
                            onClick={() => setFormData({...formData, code: `AST-${Math.random().toString(36).slice(-6).toUpperCase()}`})}
                            className="p-4 bg-slate-100 hover:bg-slate-200 rounded-2xl text-slate-600 transition-all"
                            title="Générer un code"
                          >
                            <Scan size={20} />
                          </button>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Catégorie</label>
                       <select 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold appearance-none"
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                       >
                          <option value="FURNITURE">Meubles</option>
                          <option value="ELECTRONICS">Électronique</option>
                          <option value="LINEN">Linge</option>
                          <option value="KITCHENWARE">Cuisine</option>
                          <option value="VEHICLE">Véhicules</option>
                          <option value="REAL_ESTATE">Immobilier</option>
                          <option value="OTHER">Autre</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Emplacement</label>
                       <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold" 
                        placeholder="ex: Lobby, Chambre 101..." 
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Valeur d'acquisition ($)</label>
                       <input 
                        type="number" 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold" 
                        placeholder="ex: 450" 
                        value={formData.purchaseValue}
                        onChange={(e) => setFormData({...formData, purchaseValue: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date d'achat</label>
                       <input 
                        type="date" 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold" 
                        value={formData.purchaseDate}
                        onChange={(e) => setFormData({...formData, purchaseDate: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">État initial</label>
                       <select 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent rounded-2xl text-sm outline-none focus:border-[#00d3fa]/20 focus:bg-white transition-all font-bold appearance-none"
                        value={formData.status}
                        onChange={(e) => setFormData({...formData, status: e.target.value})}
                       >
                          <option value="GOOD">Bon état</option>
                          <option value="DAMAGED">Endommagé</option>
                          <option value="UNDER_REPAIR">En réparation</option>
                       </select>
                    </div>
                 </div>
                 <div className="p-8 bg-slate-50/80 flex gap-4">
                    <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-900 transition-colors">Annuler</button>
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="flex-1 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:shadow-xl active:scale-95 transition-all disabled:opacity-50"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Enregistrer l'actif"}
                    </button>
                 </div>
               </form>
            </div>
          </div>
        )}

        {/* Scanner Simulation Overlay */}
        {showScanner && (
          <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
             <div className="relative w-full max-w-sm aspect-square border-4 border-white/20 rounded-[3rem] overflow-hidden flex items-center justify-center bg-slate-900">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00d3fa]/20 to-transparent animate-scan h-1/2 w-full" />
                <Camera size={64} className="text-white/20" />
                <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-[#00d3fa] rounded-tl-2xl" />
                <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-[#00d3fa] rounded-tr-2xl" />
                <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-[#00d3fa] rounded-bl-2xl" />
                <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-[#00d3fa] rounded-br-2xl" />
             </div>
             <h2 className="text-white text-xl font-black uppercase tracking-widest mt-12 animate-pulse">Scan en cours...</h2>
             <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Pointez le QR code de l'actif</p>
             <button 
               onClick={() => setShowScanner(false)}
               className="mt-12 px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all"
             >Annuler</button>
          </div>
        )}

        {/* Asset Details Modal */}
        {selectedAsset && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
               <div className="p-8 border-b border-gray-50 bg-slate-900 text-white flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                        <Tag size={24} />
                     </div>
                     <div>
                        <h2 className="text-xl font-black tracking-tighter uppercase">{selectedAsset.code || "SANS CODE"}</h2>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">{selectedAsset.category}</p>
                     </div>
                  </div>
                  <button onClick={() => setSelectedAsset(null)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                     <X size={24} />
                  </button>
               </div>
               <div className="p-8 space-y-8">
                  <div>
                     <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">{selectedAsset.name}</h3>
                     <div className="flex items-center gap-2 mt-2 text-slate-400">
                        <MapPin size={16} />
                        <span className="text-sm font-bold">{selectedAsset.location || "N/A"}</span>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="p-5 bg-slate-50 rounded-[2rem]">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">État Actuel</p>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${getStatusStyle(selectedAsset.status)}`}>
                           {getStatusLabel(selectedAsset.status)}
                        </span>
                     </div>
                     <div className="p-5 bg-slate-50 rounded-[2rem]">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Valeur</p>
                        <span className="text-lg font-black text-slate-900">${Number(selectedAsset.purchaseValue || 0).toLocaleString()}</span>
                     </div>
                  </div>

                  <div className="space-y-3">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Maintenance & Sécurité</p>
                     <div className="grid grid-cols-2 gap-3">
                        <button className="flex flex-col items-center gap-2 p-6 bg-slate-50 rounded-[2rem] hover:bg-red-50 hover:text-red-600 transition-all group">
                           <AlertCircle size={24} className="text-slate-300 group-hover:text-red-500" />
                           <span className="text-[10px] font-black uppercase tracking-widest">Signaler</span>
                        </button>
                        <button className="flex flex-col items-center gap-2 p-6 bg-slate-50 rounded-[2rem] hover:bg-blue-50 hover:text-blue-600 transition-all group">
                           <ShieldCheck size={24} className="text-slate-300 group-hover:text-blue-500" />
                           <span className="text-[10px] font-black uppercase tracking-widest">Vérifier</span>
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
