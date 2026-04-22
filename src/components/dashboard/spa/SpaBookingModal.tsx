"use client";

import { useForm } from "react-hook-form";
import { X, Save, Loader2, Sparkles, User, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { showToast } from "@/components/ui/Toast";

interface SpaBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SpaBookingModal({ isOpen, onClose, onSuccess }: SpaBookingModalProps) {
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) fetchServices();
  }, [isOpen]);

  const fetchServices = async () => {
    try {
      const res = await fetch("/api/spa/services");
      const data = await res.json();
      if (data.success) setServices(data.data);
    } catch (error) {
       console.error("Error fetching services:", error);
    }
  };

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      serviceId: "",
      clientId: "",
      therapistId: "",
      scheduledAt: "",
      notes: "",
    }
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const res = await fetch("/api/spa/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Erreur lors de la réservation");

      showToast("Soin réservé avec succès", "success");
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
             <div className="p-2 bg-purple-500 rounded-xl text-white">
                <Sparkles size={20} fill="white" />
             </div>
             <div>
                <h2 className="text-sm font-black uppercase tracking-widest text-[var(--color-text-primary)]">Nouvelle Réservation Spa</h2>
                <p className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase">Soins & Bien-être</p>
             </div>
          </div>
          <button onClick={onClose} className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6 overflow-y-auto">
          
          <div className="grid grid-cols-1 gap-6">
             <div>
                <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Soin / Service</label>
                <select
                  {...register("serviceId", { required: "Soin requis" })}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                >
                   <option value="">Sélectionner un soin...</option>
                   {services.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.duration} min - {s.price} USD)</option>
                   ))}
                </select>
             </div>

             <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">ID Client</label>
                   <input
                     {...register("clientId", { required: "Client requis" })}
                     className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                     placeholder="ID du client"
                   />
                </div>
                <div>
                   <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Horaire</label>
                   <input
                     type="datetime-local"
                     {...register("scheduledAt", { required: "Requis" })}
                     className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                   />
                </div>
             </div>

             <div>
                <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Thérapeute (Optionnel)</label>
                <input
                  {...register("therapistId")}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                  placeholder="ID du thérapeute"
                />
             </div>

             <div>
                <label className="block text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest mb-1.5">Notes Particulières</label>
                <textarea
                  {...register("notes")}
                  rows={3}
                  className="w-full px-4 py-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-light)] rounded-2xl focus:border-purple-500 outline-none transition-all font-bold text-sm text-[var(--color-text-primary)]"
                  placeholder="Allergies, préférences de pression, etc."
                />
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
              className="px-8 py-3 bg-purple-500 text-white rounded-2xl hover:bg-purple-600 disabled:opacity-50 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest shadow-premium active:scale-95 transition-all"
            >
              {loading ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />}
              Confirmer la Réservation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
