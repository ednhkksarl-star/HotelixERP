"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  CreditCard,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  ShoppingCart,
  Users,
  UtensilsCrossed,
  Package,
  BarChart3,
  Settings,
  Loader2,
  CalendarCheck,
  Bed,
  Sparkles,
  Wrench,
  Armchair,
  Hotel,
  Trash2,
  Clock,
  Zap,
} from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const userRole = (session?.user as any)?.role || "RECEPTIONIST";

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard/stats");
      const data = await res.json();
      if (data.success) {
        setStats(data.data.stats);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { href: "/dashboard/pms", Icon: CalendarCheck, label: "PMS / Réservations", variant: "primary", roles: ["ADMIN", "MANAGER", "RECEPTIONIST"] },
    { href: "/dashboard/rooms", Icon: Bed, label: "Gestion Chambres", roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "HOUSEKEEPING"] },
    { href: "/dashboard/housekeeping", Icon: Sparkles, label: "Housekeeping", roles: ["ADMIN", "MANAGER", "HOUSEKEEPING", "RECEPTIONIST"] },
    { href: "/dashboard/pos", Icon: ShoppingCart, label: "POS Restaurant", roles: ["ADMIN", "MANAGER", "WAITER", "CASHIER", "KITCHEN"] },
    { href: "/dashboard/maintenance", Icon: Wrench, label: "Maintenance", roles: ["ADMIN", "MANAGER", "TECHNICIAN"] },
    { href: "/dashboard/assets", Icon: Armchair, label: "Actifs", roles: ["ADMIN", "MANAGER"] },
  ];

  const allowedActions = quickActions.filter(action => {
      if (userRole === "ADMIN" || userRole === "MANAGER") return true;
      return action.roles.includes(userRole);
  });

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
      <div className="w-full h-full flex flex-col p-4 lg:p-8 overflow-y-auto bg-[var(--color-bg-secondary)] transition-colors duration-300">

        {/* WELCOME SECTION */}
        <div className="mb-8">
          <h1 className="text-3xl font-black tracking-tighter mb-1 select-none">
            <span className="text-[#ff4900]">HÔTELIX</span> <span className="text-[#00d3fa]">ERP</span>
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] font-medium">
            {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
          </p>
        </div>

        {/* KPI CARDS - HOTEL FOCUSED */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <KpiCard
            title="Taux d'Occupation"
            value={`${stats?.occupancyRate || 0}%`}
            icon={<Bed size={20} />}
            color="bg-blue-50 text-blue-600 border-blue-100"
            footer={`${stats?.occupiedRooms || 0}/${stats?.totalRooms || 0} Chambres`}
          />
          <KpiCard
            title="Arrivées ce jour"
            value={`${stats?.arrivals || 0}`}
            icon={<CalendarCheck size={20} />}
            color="bg-green-50 text-green-600 border-green-100"
            footer={`${stats?.checkedIn || 0} Enregistrés`}
          />
          <KpiCard
            title="Revenus Resto"
            value={`${stats?.salesTotal?.toLocaleString() || 0} USD`}
            icon={<UtensilsCrossed size={20} />}
            color="bg-purple-50 text-purple-600 border-purple-100"
            footer="POS Restaurant"
          />
          <KpiCard
            title="Maintenance"
            value={`${stats?.maintenanceTickets || 0}`}
            icon={<Wrench size={20} />}
            color="bg-orange-50 text-orange-600 border-orange-100"
            footer="Tickets ouverts"
          />
        </div>

        {/* MAIN CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT COL: QUICK ACTIONS */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-4 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                Modules Principaux
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {allowedActions.map((action) => (
                  <Link key={action.href} href={action.href}
                    className={`flex flex-col items-center justify-center p-6 rounded-xl border transition-all duration-300 group shadow-premium
                                    ${action.variant === 'primary'
                        ? 'bg-blue-600 text-white border-blue-500 hover:bg-blue-700'
                        : 'bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] border-[var(--color-border-light)] hover:border-blue-400 hover:bg-[var(--color-bg-hover)]'
                      }`}
                  >
                    <div className={`p-3 rounded-full mb-3 transition-transform duration-300 group-hover:scale-110 
                                    ${action.variant === 'primary' ? 'bg-white/20 text-white' : 'bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] group-hover:text-blue-600 group-hover:bg-blue-50'}`}>
                      <action.Icon size={24} />
                    </div>
                    <span className="font-medium text-sm text-center">{action.label}</span>
                  </Link>
                ))}
              </div>
            </section>

            {/* Modules Section */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <ModuleLink
                href="/dashboard/pms"
                icon={<Hotel className="text-blue-500" />}
                title="PMS (Plan d'étage)"
                desc="Gestion visuelle"
              />
              <ModuleLink
                href="/dashboard/yield"
                icon={<TrendingUp className="text-orange-500" />}
                title="Yield Management"
                desc="Tarification IA"
              />
              <ModuleLink
                href="/dashboard/mice"
                icon={<Users className="text-indigo-500" />}
                title="MICE & Events"
                desc="Salles & Séminaires"
              />
              <ModuleLink
                href="/dashboard/spa"
                icon={<Sparkles className="text-purple-500" />}
                title="Spa & Wellness"
                desc="Soins & Détente"
              />
              <ModuleLink
                href="/dashboard/housekeeping"
                icon={<Trash2 className="text-green-500" />}
                title="Housekeeping"
                desc="Nettoyage"
              />
              {/* Existing ones if any... */}
            </div>
          </div>

          {/* RIGHT COL: STATUS */}
          <div className="space-y-6">
             <div className="bg-[var(--color-bg-primary)] rounded-xl border border-[var(--color-border-light)] shadow-premium p-6 transition-colors duration-300">
                <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-4">État des Chambres</h2>
                <div className="space-y-3">
                    <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform cursor-default">
                        <span className="text-[var(--color-text-secondary)] text-sm flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]"></span> Disponibles</span>
                        <span className="font-bold text-[var(--color-text-primary)]">{stats?.availableRooms || 0}</span>
                    </div>
                    <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform cursor-default">
                        <span className="text-[var(--color-text-secondary)] text-sm flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]"></span> Occupées</span>
                        <span className="font-bold text-[var(--color-text-primary)]">{stats?.occupiedRooms || 0}</span>
                    </div>
                    <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform cursor-default">
                        <span className="text-[var(--color-text-secondary)] text-sm flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.4)]"></span> À Nettoyer</span>
                        <span className="font-bold text-[var(--color-text-primary)]">{stats?.dirtyRooms || 0}</span>
                    </div>
                    <div className="flex justify-between items-center group/item hover:translate-x-1 transition-transform cursor-default">
                        <span className="text-[var(--color-text-secondary)] text-sm flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gray-500 shadow-[0_0_8px_rgba(107,114,128,0.4)]"></span> Maintenance</span>
                        <span className="font-bold text-[var(--color-text-primary)]">{stats?.maintenanceRooms || 0}</span>
                    </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}

function ModuleLink({ href, icon, title, desc }: { href: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Link 
      href={href}
      className="bg-[var(--color-bg-primary)] p-5 rounded-3xl border border-[var(--color-border-light)] shadow-premium hover:shadow-xl hover:scale-[1.02] transition-all group flex flex-col gap-3"
    >
      <div className="p-3 bg-[var(--color-bg-tertiary)] rounded-2xl w-fit group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-tighter">{title}</h3>
        <p className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase italic">{desc}</p>
      </div>
    </Link>
  );
}
