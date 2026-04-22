import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { OrderStatus, Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ success: false, error: "Non authentifié" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const type = searchParams.get("type") || "active";

        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfToday = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            23,
            59,
            59,
            999
        );

        let where: Prisma.KitchenOrderWhereInput = {};

        if (type === "active") {
            where = {
                status: {
                    in: [
                        OrderStatus.PENDING,
                        OrderStatus.IN_PREPARATION,
                        OrderStatus.READY,
                    ],
                },
            };
        } else if (type === "today") {
            where = {
                createdAt: { gte: startOfToday, lte: endOfToday },
            };
        } else if (type === "past") {
            where = {
                createdAt: { lt: startOfToday },
                status: OrderStatus.DELIVERED,
            };
        }

        const orders = await prisma.kitchenOrder.findMany({
            where,
            include: {
                sale: {
                    include: {
                        client: true,
                        items: { include: { product: true } },
                    },
                },
            },
            orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
        });

        const formattedOrders = orders.map((order) => ({
            ...order,
            sale: order.sale
                ? {
                      ...order.sale,
                      client: order.sale.client,
                      items: order.sale.items,
                  }
                : null,
        }));

        return NextResponse.json({ success: true, data: formattedOrders });
    } catch (error: any) {
        console.error("Kitchen API Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
