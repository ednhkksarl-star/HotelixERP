"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Lock, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { showToast } from "@/components/ui/Toast";

export default function SecuritySettingsPage() {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            showToast("Le nouveau mot de passe doit faire au moins 6 caractères", "error");
            return;
        }
        if (newPassword !== confirmPassword) {
            showToast("Les deux mots de passe ne correspondent pas", "error");
            return;
        }
        setSaving(true);
        try {
            const res = await fetch("/api/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    currentPassword,
                    password: newPassword,
                }),
            });
            const json = await res.json();
            if (json.success) {
                showToast("Mot de passe modifié", "success");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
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
                                <Lock className="text-[#00d3fa]" size={24} />
                                Sécurité
                            </h1>
                            <p className="text-sm text-gray-500">Mot de passe et authentification</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 p-6">
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100">
                                <h2 className="font-semibold text-gray-900">Changer le mot de passe</h2>
                                <p className="text-sm text-gray-500 mt-1">Utilisez un mot de passe d’au moins 6 caractères.</p>
                            </div>
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe actuel</label>
                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#00d3fa]/30 focus:border-[#00d3fa]"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#00d3fa]/30 focus:border-[#00d3fa]"
                                        placeholder="••••••••"
                                        minLength={6}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le nouveau mot de passe</label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-[#00d3fa]/30 focus:border-[#00d3fa]"
                                        placeholder="••••••••"
                                        minLength={6}
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="px-4 py-2 bg-[#00d3fa] text-white font-medium rounded-lg hover:bg-[#00b8e6] disabled:opacity-50"
                                    >
                                        {saving ? "Enregistrement..." : "Mettre à jour le mot de passe"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
