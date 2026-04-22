import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        // 1. Calculate Monthly Sales Revenue (Restaurant/POS)
        const sales = await prisma.sale.findMany({
            where: {
                status: "COMPLETED",
                createdAt: {
                    gte: firstDayOfMonth,
                    lte: lastDayOfMonth,
                },
            },
            select: { totalNet: true }
        });
        const salesRevenue = sales.reduce((acc: number, sale: any) => acc + Number(sale.totalNet), 0);

        // 2. Calculate Monthly Booking Revenue (PMS)
        const bookings = await prisma.booking.findMany({
            where: {
                status: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] },
                createdAt: {
                    gte: firstDayOfMonth,
                    lte: lastDayOfMonth,
                },
            },
            select: { totalAmount: true }
        });
        const bookingRevenue = bookings.reduce((acc: number, booking: any) => acc + Number(booking.totalAmount), 0);

        const totalRevenue = salesRevenue + bookingRevenue;

        // 3. Calculate Monthly Expenses
        const expenses = await prisma.expense.findMany({
            where: {
                date: {
                    gte: firstDayOfMonth,
                    lte: lastDayOfMonth,
                },
            },
            select: { amount: true }
        });
        const totalExpenses = expenses.reduce((acc: number, expense: any) => acc + Number(expense.amount), 0);

        // 4. Net Profit
        const netProfit = totalRevenue - totalExpenses;

        // 5. Revenue by Source
        const revenueBySource = [
            { source: "Chambres (PMS)", amount: bookingRevenue },
            { source: "Restauration (POS)", amount: salesRevenue },
        ];

        // 6. Profitability by Room Category (Simplified)
        const categories = await prisma.roomCategory.findMany({
            include: {
                rooms: {
                    include: {
                        bookings: {
                            where: {
                                createdAt: {
                                    gte: firstDayOfMonth,
                                    lte: lastDayOfMonth,
                                }
                            }
                        }
                    }
                }
            }
        });

        const profitabilityByRoom = categories.map((cat: any) => {
            const catRevenue = cat.rooms.reduce((acc: number, room: any) => {
                return acc + room.bookings.reduce((bAcc: number, b: any) => bAcc + Number(b.totalAmount), 0);
            }, 0);
            return {
                category: cat.name,
                revenue: catRevenue,
                occupancy: cat.rooms.length > 0 ? Math.round((cat.rooms.filter((r: any) => r.status === 'OCCUPIED').length / cat.rooms.length) * 100) : 0
            };
        });

        return NextResponse.json({
            success: true,
            data: {
                totalRevenue,
                totalExpenses,
                netProfit,
                revenueBySource,
                profitabilityByRoom,
                period: {
                    start: firstDayOfMonth,
                    end: lastDayOfMonth
                }
            }
        });

    } catch (error: any) {
        console.error("[FINANCE_STATS_API]", error);
        return NextResponse.json({ error: "Internal Server Error", message: error.message }, { status: 500 });
    }
}
