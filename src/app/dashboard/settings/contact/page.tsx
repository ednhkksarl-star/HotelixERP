"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Mail, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { showToast } from "@/components/ui/Toast";

export default function ContactSettingsPage() {
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetch("/api/profile")
            .then((r) => r.ok ? r.json() : null)
            .then((j) => {
                if (j?.success && j.data) {
                    setEmail(j.data.email || "");
                    setPhone(j.data.phone || "");
                }
            })
            .finally(() => setLoading(false));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await fetch("/api/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim().toLowerCase(), phone: phone.trim() || null }),
            });
            const json = await res.json();
            if (json.success) {
                showToast("Coordonnées mises à jour", "success");
            } else {
                showToast(json.error || "Erreur", "error");
            }
        } catch {
            showToast("Erreur serveur", "error");
        } finally {
            setSaving(false);
        }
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
                                <Mail className="text-[#00d3fa]" size={24} />
                                Coordonnées
                            </h1>
                            <p className="text-sm text-gray-500">Email et téléphone</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 p-6">
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100">
                                <h2 className="font-semibold text-gray-900">Contact</h2>
                                <p className="text-sm text-gray-500 mt-1">Ces informations peuvent être utilisées pour la récupération de compte et les notifications.</p>
                            </div>
                            {loading ? (
                                <div className="p-8 text-center text-gray-500">Chargement...</div>
                            ) : (
                                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#00d3fa]/30 focus:border-[#00d3fa]"
                                            placeholder="vous@exemple.com"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone (optionnel)</label>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#00d3fa]/30 focus:border-[#00d3fa]"
                                            placeholder="+243 000 000 000"
                                        />
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="px-4 py-2 bg-[#00d3fa] text-white font-medium rounded-lg hover:bg-[#00b8e6] disabled:opacity-50"
                                        >
                                            {saving ? "Enregistrement..." : "Enregistrer"}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
