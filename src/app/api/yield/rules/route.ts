import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rules = await prisma.yieldRule.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: rules });
  } catch (error) {
    console.error("Error fetching yield rules:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, roomCategoryId, minOccupancy, priceAdjustment, adjustmentType, startDate, endDate } = body;

    const rule = await prisma.yieldRule.create({
      data: {
        name,
        roomCategoryId,
        minOccupancy: minOccupancy ? parseInt(minOccupancy) : null,
        priceAdjustment,
        adjustmentType,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    return NextResponse.json({ success: true, data: rule });
  } catch (error) {
    console.error("Error creating yield rule:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
