import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const products = await prisma.product.findMany({
      where: { active: true },
      include: {
        stockItems: true,
        costs: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      },
      orderBy: { name: "asc" }
    });

    const stockMatrix = products.map((p: any) => {
      const depot = p.stockItems.find((i: any) => i.location === "DEPOT")?.quantity || 0;
      const frigo = p.stockItems.find((i: any) => i.location === "FRIGO")?.quantity || 0;
      const casier = p.stockItems.find((i: any) => i.location === "CASIER")?.quantity || 0;
      const economat = p.stockItems.find((i: any) => i.location === "ECONOMAT")?.quantity || 0;
      const cuisine = p.stockItems.find((i: any) => i.location === "CUISINE")?.quantity || 0;

      const total = depot + frigo + casier + economat + cuisine;
      const unitCost = p.costs[0]?.unitCostUsd || 0;

      return {
        id: p.id,
        name: p.name,
        type: p.type,
        vendable: p.vendable,
        unit: p.saleUnit,
        locations: { DEPOT: depot, FRIGO: frigo, CASIER: casier, ECONOMAT: economat, CUISINE: cuisine },
        totalQuantity: total,
        unitCost: unitCost,
        totalValue: total * unitCost
      };
    });

    return NextResponse.json({ success: true, data: stockMatrix });
  } catch (error: any) {
    console.error("Stock GET Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { productId, type, quantity, fromLocation, toLocation, reason } = body;

    const movement = await prisma.stockMovement.create({
      data: {
        productId,
        type,
        quantity: parseFloat(quantity),
        fromLocation,
        toLocation,
        reason,
        userId: (session.user as any).id
      }
    });

    // Update stock_items accordingly
    if (type === "TRANSFER") {
      // Decrease fromLocation
      await prisma.stockItem.upsert({
        where: { productId_location: { productId, location: fromLocation } },
        update: { quantity: { decrement: parseFloat(quantity) } },
        create: { productId, location: fromLocation, quantity: -parseFloat(quantity) }
      });
      // Increase toLocation
      await prisma.stockItem.upsert({
        where: { productId_location: { productId, location: toLocation } },
        update: { quantity: { increment: parseFloat(quantity) } },
        create: { productId, location: toLocation, quantity: parseFloat(quantity) }
      });
    } else if (type === "IN") {
      await prisma.stockItem.upsert({
        where: { productId_location: { productId, location: toLocation } },
        update: { quantity: { increment: parseFloat(quantity) } },
        create: { productId, location: toLocation, quantity: parseFloat(quantity) }
      });
    } else if (type === "OUT" || type === "LOSS") {
      await prisma.stockItem.upsert({
        where: { productId_location: { productId, location: fromLocation } },
        update: { quantity: { decrement: parseFloat(quantity) } },
        create: { productId, location: fromLocation, quantity: -parseFloat(quantity) }
      });
    }

    return NextResponse.json({ success: true, data: movement });
  } catch (error: any) {
    console.error("Stock POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
