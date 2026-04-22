import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as any)?.id;

        if (!userId) {
            return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true, phone: true, role: true },
        });

        if (!user) {
            return NextResponse.json({ success: false, error: "Utilisateur introuvable" }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: user });
    } catch (error) {
        console.error("Error fetching profile:", error);
        return NextResponse.json({ success: false, error: "Erreur serveur" }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as any)?.id;

        if (!userId) {
            return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
        }

        const body = await request.json();
        const { name, email, phone, password, currentPassword } = body;

        const updateData: Record<string, unknown> = {};
        if (name !== undefined) updateData.name = String(name).trim();
        if (email !== undefined) updateData.email = String(email).trim().toLowerCase();
        if (phone !== undefined) updateData.phone = phone === "" ? null : String(phone).trim();

        if (password && password.length >= 6) {
            const u = await prisma.user.findUnique({
                where: { id: userId },
                select: { passwordHash: true },
            });
            if (!u) return NextResponse.json({ success: false, error: "Utilisateur introuvable" }, { status: 404 });
            if (!currentPassword || !(await verifyPassword(currentPassword, u.passwordHash))) {
                return NextResponse.json({ success: false, error: "Mot de passe actuel incorrect." }, { status: 403 });
            }
            updateData.passwordHash = await hashPassword(password);
        }

        const updated = await prisma.user.update({
            where: { id: userId },
            data: updateData as { name?: string; email?: string; phone?: string | null; passwordHash?: string },
            select: { id: true, name: true, email: true, phone: true, role: true },
        });

        return NextResponse.json({ success: true, data: updated });
    } catch (error) {
        console.error("Error updating profile:", error);
        return NextResponse.json({ success: false, error: "Erreur serveur" }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const userId = (session?.user as any)?.id;

        if (!userId) {
            return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
        }

        const body = await request.json().catch(() => ({}));
        const { password } = body;

        if (!password) {
            return NextResponse.json({ success: false, error: "Mot de passe requis pour confirmer." }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { passwordHash: true, email: true },
        });

        if (!user) {
            return NextResponse.json({ success: false, error: "Utilisateur introuvable" }, { status: 404 });
        }

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) {
            return NextResponse.json({ success: false, error: "Mot de passe incorrect." }, { status: 403 });
        }

        try {
            await prisma.user.delete({ where: { id: userId } });
        } catch (e) {
            console.error("Error deleting user:", e);
            return NextResponse.json(
                {
                    success: false,
                    error:
                        "Impossible de supprimer le compte (données liées). Contactez un administrateur.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json({ success: true, message: "Compte supprimé." });
    } catch (error) {
        console.error("Error deleting account:", error);
        return NextResponse.json({ success: false, error: "Erreur serveur" }, { status: 500 });
    }
}
