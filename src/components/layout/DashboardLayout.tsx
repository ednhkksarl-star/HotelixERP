"use client";

/**
 * Dashboard Layout Component (Optimized)
 * Fixed sidebar, clean design, with date/time
 */

import { useState, useMemo, useCallback, memo, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingCart,
  Package,
  UtensilsCrossed,
  Users,
  ShoppingBag,
  TrendingDown,
  BarChart3,
  Settings,
  Menu,
  LogOut,
  Flame,
  FileText,
  TrendingUp,
  Receipt,
  Bed,
  Armchair,
  Wrench,
  Briefcase,
  CalendarCheck,
  Wallet,
  Sparkles,
  LayoutDashboard,
  Waves,
  Car,
  Trees,
  Mic2,
  LineChart
} from "lucide-react";
import "@/styles/theme.scss";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui";

// Menu items with role-based visibility and Lucide icons
const menuItems = [
  {
    label: "Tableau de Bord",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "ACCOUNTANT"],
  },
  {
    label: "PMS (Réception)",
    href: "/dashboard/pms",
    icon: CalendarCheck,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST"],
  },
  {
    label: "Chambres",
    href: "/dashboard/rooms",
    icon: Bed,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "HOUSEKEEPING"],
  },
  {
    label: "Housekeeping",
    href: "/dashboard/housekeeping",
    icon: Sparkles,
    roles: ["ADMIN", "MANAGER", "HOUSEKEEPING", "RECEPTIONIST"],
  },
  {
    label: "POS (Restaurant)",
    href: "/dashboard/pos",
    icon: ShoppingCart,
    roles: ["ADMIN", "MANAGER", "WAITER", "CASHIER", "KITCHEN", "RECEPTIONIST"],
  },
  {
    label: "Cuisine (KDS)",
    href: "/dashboard/kitchen",
    icon: Flame,
    roles: ["ADMIN", "MANAGER", "KITCHEN"],
  },
  {
    label: "Piscine & Wellness",
    href: "/dashboard/spa",
    icon: Waves,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST"],
  },
  {
    label: "Terrasse & Espaces",
    href: "/dashboard/mice",
    icon: Trees,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST"],
  },
  {
    label: "Parking",
    href: "/dashboard/parking",
    icon: Car,
    roles: ["ADMIN", "MANAGER", "RECEPTIONIST", "SECURITY"],
  },
  {
    label: "Stocks & Achats",
    href: "/dashboard/stock",
    icon: Package,
    roles: ["ADMIN", "MANAGER", "KITCHEN"],
  },
  {
    label: "Actifs & Inventaire",
    href: "/dashboard/assets",
    icon: Armchair,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "Maintenance",
    href: "/dashboard/maintenance",
    icon: Wrench,
    roles: ["ADMIN", "MANAGER", "TECHNICIAN"],
  },
  {
    label: "Yield & Pricing",
    href: "/dashboard/yield",
    icon: LineChart,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "Ressources Humaines",
    href: "/dashboard/hr",
    icon: Briefcase,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "Finance & Rapports",
    href: "/dashboard/finance",
    icon: Wallet,
    roles: ["ADMIN", "MANAGER", "ACCOUNTANT"],
  },
  {
    label: "Paramètres",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["ADMIN"],
  },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
  disablePadding?: boolean;
}

function DashboardLayout({ children, disablePadding = false }: DashboardLayoutProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Auto-collapse sidebar in POS mode on landscape/tablets
  useEffect(() => {
    if (disablePadding && window.innerWidth < 1280) {
      setSidebarOpen(false);
    }
  }, [disablePadding]);

  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  // Update time every minute
  useEffect(() => {
    setCurrentTime(new Date()); // Set initial time on client only
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  // Memoize user role to prevent recalculation
  const userRole = useMemo(
    () => (session?.user as any)?.role || "RECEPTIONIST",
    [session?.user]
  );

  // Memoize filtered menu items
  const filteredMenuItems = useMemo(
    () => menuItems.filter((item) => {
        // If role is ADMIN or MANAGER, show everything usually, but explicit check is better
        if (userRole === "ADMIN" || userRole === "MANAGER") return true;
        return item.roles.includes(userRole);
    }),
    [userRole]
  );

  // Memoize user initials
  const userInitials = useMemo(() => {
    const name = session?.user?.name || "User";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [session?.user?.name]);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Memoize callbacks
  const handleLogoutClick = useCallback(() => {
    setShowLogoutModal(true);
  }, []);

  const confirmLogout = useCallback(async () => {
    await signOut({ callbackUrl: "/login" });
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  // Format time and date
  const formattedTime = useMemo(() => {
    if (!currentTime) return "";
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(currentTime);
  }, [currentTime]);

  const formattedDate = useMemo(() => {
    if (!currentTime) return "";
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(currentTime);
  }, [currentTime]);

  return (
    <div className="flex h-screen bg-[var(--color-bg-secondary)] overflow-hidden transition-colors duration-300">
      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-[var(--color-bg-primary)] border-r border-[var(--color-border-light)] transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 flex flex-col shadow-xl",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo Area */}
        <div className="flex items-center gap-3 h-16 border-b border-[var(--color-border-light)] bg-[var(--color-bg-primary)] px-6">
           <div className="relative w-10 h-10 flex-shrink-0 bg-white rounded-lg p-1 shadow-sm flex items-center justify-center border border-[var(--color-border-light)]">
              <Image
                src="/images/logos/logo.png"
                alt="Logo Hôtelix"
                fill
                sizes="40px"
                className="object-contain p-0.5"
                priority
              />
           </div>
           <h1 className="text-lg font-black tracking-tighter !text-black dark:!text-white">
             <span className="text-[#ff4900]">HÔTELIX</span> <span className="text-[#00d3fa]">ERP</span>
           </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-hide">
          {filteredMenuItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
            const Icon = item.icon;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => window.innerWidth < 1024 && closeSidebar()}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors group",
                  isActive
                    ? "bg-blue-600 text-white shadow-md"
                    : "!text-black dark:!text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:!text-black dark:hover:!text-white"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive ? "text-white" : "!text-black dark:!text-slate-400 group-hover:!text-black dark:group-hover:!text-white")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Profile (Bottom) */}
        <div className="p-4 border-t border-[var(--color-border-light)] bg-[var(--color-bg-primary)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-blue-500/30">
              {userInitials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-black !text-black dark:!text-white truncate">
                {session?.user?.name}
              </p>
              <p className="text-xs !text-slate-600 truncate capitalize">
                {userRole?.toLowerCase()}
              </p>
            </div>
          </div>
          
          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-300 hover:bg-red-600 hover:text-white transition-colors text-sm font-medium"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-[var(--color-bg-primary)] shadow-sm flex items-center justify-between px-4 lg:px-6 z-10 border-b border-[var(--color-border-light)] transition-colors duration-300">
          <div className="flex items-center gap-4">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-md hover:bg-[var(--color-bg-hover)] lg:hidden text-[var(--color-text-primary)]"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            {/* Breadcrumb / Page Title can go here */}
            <div className="hidden md:block">
               <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                 {menuItems.find(i => pathname?.startsWith(i.href))?.label || "Tableau de Bord"}
               </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
             {/* Time Display */}
             <div className="hidden sm:flex flex-col items-end mr-2">
               <span className="text-lg font-bold text-[var(--color-text-primary)] leading-none">{formattedTime}</span>
               <span className="text-xs text-[var(--color-text-muted)] capitalize">{formattedDate}</span>
             </div>
             
             <ThemeToggle />
          </div>
        </header>

        {/* Page Content */}
        <main className={cn(
          "flex-1 overflow-auto bg-[var(--color-bg-secondary)] relative transition-colors duration-300", 
          !disablePadding && "p-4 lg:p-6"
        )}>
          {children}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden scale-100 animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Confirmer la déconnexion
              </h3>
              <p className="text-gray-500 mb-6">
                Êtes-vous sûr de vouloir vous déconnecter de la session actuelle ?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={confirmLogout}
                  className="flex-1 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-500/30"
                >
                  Déconnecter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(DashboardLayout);
