"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { signOut } from "next-auth/react";
import { showToast } from "@/components/ui/Toast";

interface DeleteAccountModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function DeleteAccountModal({ isOpen, onClose }: DeleteAccountModalProps) {
    const [password, setPassword] = useState("");
    const [confirmText, setConfirmText] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (confirmText !== "SUPPRIMER") {
            showToast("Veuillez taper SUPPRIMER pour confirmer.", "error");
            return;
        }
        if (!password) {
            showToast("Entrez votre mot de passe.", "error");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch("/api/profile", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });
            const json = await res.json();
            if (json.success) {
                showToast("Compte supprimé. Déconnexion...", "success");
                onClose();
                await signOut({ callbackUrl: "/login" });
            } else {
                showToast(json.error || "Erreur", "error");
            }
        } catch {
            showToast("Erreur serveur", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Supprimer le compte" size="md">
            <p className="text-sm text-gray-600 mb-4">
                Cette action est irréversible. Toutes vos données seront supprimées définitivement.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
                        placeholder="Votre mot de passe"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tapez <span className="font-mono font-bold text-red-600">SUPPRIMER</span> pour confirmer
                    </label>
                    <input
                        type="text"
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-red-500/30 focus:border-red-500 uppercase"
                        placeholder="SUPPRIMER"
                    />
                </div>
                <div className="flex gap-2 justify-end pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                        Annuler
                    </button>
                    <button
                        type="submit"
                        disabled={loading || confirmText !== "SUPPRIMER"}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                    >
                        {loading ? "..." : "Supprimer mon compte"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
