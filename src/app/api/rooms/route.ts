import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: "Non authentifié" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const status = searchParams.get("status");

    const rooms = await prisma.room.findMany({
      where: {
        ...(categoryId && { categoryId }),
        ...(status && { status: status as any }),
      },
      include: {
        category: true,
      },
      orderBy: {
        number: "asc",
      },
    });

    return NextResponse.json({ success: true, data: rooms });
  } catch (error: any) {
    console.error("GET Rooms Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 403 });
    }

    const body = await request.json();
    const { number, categoryId, floor, status, price } = body;

    const newRoom = await prisma.room.create({
      data: {
        number,
        categoryId,
        floor: parseInt(floor),
        status: status || "AVAILABLE",
        price: price ? parseFloat(price) : undefined,
      },
    });

    return NextResponse.json({ success: true, data: newRoom });
  } catch (error: any) {
    console.error("POST Room Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
