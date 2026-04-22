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

    const spots = await prisma.parkingSpot.findMany({
      include: {
        client: {
          select: { name: true }
        }
      },
      orderBy: {
        number: "asc"
      }
    });

    return NextResponse.json({ success: true, data: spots });
  } catch (error: any) {
    console.error("GET Parking Spots Error:", error);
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
    const { number, type, level, notes } = body;

    const newSpot = await prisma.parkingSpot.create({
      data: {
        number,
        type,
        level,
        notes,
        status: "AVAILABLE"
      }
    });

    return NextResponse.json({ success: true, data: newSpot });
  } catch (error: any) {
    console.error("POST Parking Spot Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
