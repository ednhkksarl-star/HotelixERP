import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

        // 1. Sales Stats (Today)
        const sales = await prisma.sale.findMany({
            where: {
                status: "COMPLETED",
                createdAt: {
                    gte: startOfDay,
                    lt: endOfDay,
                },
            },
            select: { totalNet: true }
        });

        const salesCount = sales.length;
        const salesTotal = sales.reduce((acc: number, sale: any) => acc + Number(sale.totalNet), 0);
        const avgTicket = salesCount > 0 ? salesTotal / salesCount : 0;

        // 2. Room Stats
        const rooms = await prisma.room.findMany({
            select: { status: true }
        });

        const totalRooms = rooms.length;
        const occupiedRooms = rooms.filter((r: any) => r.status === "OCCUPIED").length;
        const availableRooms = rooms.filter((r: any) => r.status === "AVAILABLE").length;
        const dirtyRooms = rooms.filter((r: any) => r.status === "DIRTY").length;
        const maintenanceRooms = rooms.filter((r: any) => r.status === "MAINTENANCE").length;
        const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

        // 3. Today's Bookings (Arrivals)
        const arrivals = await prisma.booking.count({
            where: {
                checkIn: {
                    gte: startOfDay,
                    lt: endOfDay,
                }
            }
        });

        const checkedIn = await prisma.booking.count({
            where: {
                status: "CHECKED_IN",
                checkIn: {
                    gte: startOfDay,
                    lt: endOfDay,
                }
            }
        });

        // 4. Maintenance
        const maintenanceTickets = await prisma.maintenanceTicket.count({
            where: { status: "OPEN" }
        });

        // 5. Low Stock Alerts
        const lowStockCount = await prisma.stockItem.count({
            where: { quantity: { lte: 5 } }
        });

        // 6. Recent Activity (Last 5 Sales)
        const recentSales = await prisma.sale.findMany({
            take: 5,
            orderBy: { createdAt: "desc" },
            include: { user: { select: { name: true } } }
        });

        const activity = recentSales.map((sale: any) => ({
            type: "SALE",
            id: sale.id,
            title: `Vente #${sale.ticketNum}`,
            time: sale.createdAt,
            value: `${Number(sale.totalNet).toLocaleString()} USD`,
            user: sale.user?.name || "Inconnu"
        }));

        return NextResponse.json({
            success: true,
            data: {
                stats: {
                    salesCount,
                    salesTotal,
                    avgTicket,
                    lowStockCount,
                    occupancyRate,
                    totalRooms,
                    occupiedRooms,
                    availableRooms,
                    dirtyRooms,
                    maintenanceRooms,
                    arrivals,
                    checkedIn,
                    maintenanceTickets
                },
                activity
            }
        });

    } catch (error: any) {
        console.error("[DASHBOARD_STATS]", error);
        return NextResponse.json({ error: "Internal Server Error", message: error.message }, { status: 500 });
    }
}
