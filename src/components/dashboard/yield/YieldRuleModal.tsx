"use client";

import { useForm } from "react-hook-form";
import { X, Save, Loader2, Zap } from "lucide-react";
import { useState } from "react";
import { showToast } from "@/components/ui/Toast";

interface YieldRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function YieldRuleModal({ isOpen, onClose, onSuccess }: YieldRuleModalProps) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: "",
      minOccupancy: "",
      priceAdjustment: "",
      adjustmentType: "PERCENTAGE",
      startDate: "",
      endDate: "",
    }
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const res = await fetch("/api/yield/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Erreur lors de la création");

      showToast("Règle créée avec succès", "success");
      onSuccess();
      onClose();
    } catch (error: any) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150] flex items-center justify-center p-2 sm:p-4">
      <div className="bg-[var(--color-bg-primary)] rounded-3xl shadow-premium w-full max-w-lg flex flex-col max-h-[95vh] animate-in fade-in zoom-in duration-200 border border-[var(--color-border-light)] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-[var(--color-border-light)] bg-[var(--color-bg-tertiary)] shrink-0">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-[var(--color-warning)] rounded-xl text-white">
                <Zap size={20} fill="currentColor" />
             </div>
             <div>
                <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Nouvelle Règle Yield</h2>
                <p className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase">Optimisation RevPAR</p>
             </div>
          </div>
          <button onClick={onClose} className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6 overflow-y-auto">
          
          <div className="grid grid-cols-1 gap-6">
             <div>
                <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Nom de la règle</label>
                <input
                  {...register("name", { required: "Nom requis" })}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-[var(--color-warning)] outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                  placeholder="Ex: Haute Saison +15%"
                />
             </div>

             <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Seuil Occupation (%)</label>
                   <input
                     type="number"
                     {...register("minOccupancy", { required: "Requis" })}
                     className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-[var(--color-warning)] outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                     placeholder="Ex: 80"
                   />
                </div>
                <div>
                   <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Ajustement Prix</label>
                   <input
                     type="number"
                     {...register("priceAdjustment", { required: "Requis" })}
                     className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-[var(--color-warning)] outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                     placeholder="Ex: 15"
                   />
                </div>
             </div>

             <div>
                <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Type d'ajustement</label>
                <select
                  {...register("adjustmentType")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-[var(--color-warning)] outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                >
                   <option value="PERCENTAGE">Pourcentage (%)</option>
                   <option value="FIXED_AMOUNT">Montant Fixe (USD)</option>
                </select>
             </div>

             <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Date Début (Optionnel)</label>
                   <input
                     type="date"
                     {...register("startDate")}
                     className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-[var(--color-warning)] outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                   />
                </div>
                <div>
                   <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Date Fin (Optionnel)</label>
                   <input
                     type="date"
                     {...register("endDate")}
                     className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-[var(--color-warning)] outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                   />
                </div>
             </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-[var(--color-warning)] text-white rounded-2xl hover:bg-[var(--color-warning-dark)] disabled:opacity-50 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest shadow-premium active:scale-95 transition-all"
            >
              {loading ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />}
              Créer la règle
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
