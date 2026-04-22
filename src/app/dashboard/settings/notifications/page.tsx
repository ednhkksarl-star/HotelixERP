"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Bell, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { showToast } from "@/components/ui/Toast";

const STORAGE_KEY = "resto_notifications_prefs";

type NotifPrefs = {
    emailSalesSummary: boolean;
    emailLowStock: boolean;
    emailNewUser: boolean;
};

const defaultPrefs: NotifPrefs = {
    emailSalesSummary: true,
    emailLowStock: true,
    emailNewUser: false,
};

function loadPrefs(): NotifPrefs {
    if (typeof window === "undefined") return defaultPrefs;
    try {
        const s = localStorage.getItem(STORAGE_KEY);
        if (s) return { ...defaultPrefs, ...JSON.parse(s) };
    } catch {}
    return defaultPrefs;
}

function savePrefs(prefs: NotifPrefs) {
    if (typeof window === "undefined") return;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
}

export default function NotificationsSettingsPage() {
    const [prefs, setPrefs] = useState<NotifPrefs>(defaultPrefs);
    const [mounted, setMounted] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setPrefs(loadPrefs());
        setMounted(true);
    }, []);

    const update = (k: keyof NotifPrefs, v: boolean) => {
        const next = { ...prefs, [k]: v };
        setPrefs(next);
        savePrefs(next);
    };

    const handleSave = () => {
        setSaving(true);
        savePrefs(prefs);
        setTimeout(() => {
            setSaving(false);
            showToast("Préférences enregistrées", "success");
        }, 300);
    };

    return (
        <DashboardLayout>
            <div className="w-full flex flex-col overflow-y-auto bg-gray-50">
                <div className="bg-white border-b border-gray-200 p-6">
                    <div className="max-w-2xl mx-auto flex items-center gap-4">
                        <Link
                            href="/dashboard/settings"
                            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                        >
                            <ArrowLeft size={20} />
                        </Link>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <Bell className="text-[#00d3fa]" size={24} />
                                Notifications
                            </h1>
                            <p className="text-sm text-gray-500">Alertes produits et mises à jour</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 p-6">
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100">
                                <h2 className="font-semibold text-gray-900">Préférences</h2>
                                <p className="text-sm text-gray-500 mt-1">Choisissez les types d’alertes que vous souhaitez recevoir (paramètres enregistrés localement).</p>
                            </div>
                            {!mounted ? (
                                <div className="p-8 text-center text-gray-500">Chargement...</div>
                            ) : (
                                <div className="p-6 space-y-4">
                                    <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                                        <span className="text-sm font-medium text-gray-900">Résumé des ventes par email</span>
                                        <input
                                            type="checkbox"
                                            checked={prefs.emailSalesSummary}
                                            onChange={(e) => update("emailSalesSummary", e.target.checked)}
                                            className="rounded border-gray-300 text-[#00d3fa] focus:ring-[#00d3fa]"
                                        />
                                    </label>
                                    <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                                        <span className="text-sm font-medium text-gray-900">Alerte stock bas</span>
                                        <input
                                            type="checkbox"
                                            checked={prefs.emailLowStock}
                                            onChange={(e) => update("emailLowStock", e.target.checked)}
                                            className="rounded border-gray-300 text-[#00d3fa] focus:ring-[#00d3fa]"
                                        />
                                    </label>
                                    <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer">
                                        <span className="text-sm font-medium text-gray-900">Nouvel utilisateur créé</span>
                                        <input
                                            type="checkbox"
                                            checked={prefs.emailNewUser}
                                            onChange={(e) => update("emailNewUser", e.target.checked)}
                                            className="rounded border-gray-300 text-[#00d3fa] focus:ring-[#00d3fa]"
                                        />
                                    </label>
                                    <div className="flex justify-end pt-2">
                                        <button
                                            type="button"
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="px-4 py-2 bg-[#00d3fa] text-white font-medium rounded-lg hover:bg-[#00b8e6] disabled:opacity-50"
                                        >
                                            {saving ? "..." : "Enregistrer"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
