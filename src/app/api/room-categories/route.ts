import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const categories = await prisma.roomCategory.findMany({
            orderBy: { name: "asc" },
        });

        return NextResponse.json({
            success: true,
            data: categories,
        });
    } catch (error) {
        console.error("Error fetching room categories:", error);
        return NextResponse.json(
            { success: false, error: "Erreur lors du chargement des catégories" },
            { status: 500 }
        );
    }
}
