import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const events = await prisma.miceEvent.findMany({
      include: {
        space: true,
        client: true,
        manager: true,
      },
      orderBy: { startDate: "desc" },
    });

    return NextResponse.json({ success: true, data: events });
  } catch (error) {
    console.error("Error fetching mice events:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, spaceId, clientId, startDate, endDate, totalAmount, notes } = body;

    const event = await prisma.miceEvent.create({
      data: {
        name,
        spaceId,
        clientId,
        userId: (session.user as any).id,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        totalAmount,
        notes,
      },
    });

    return NextResponse.json({ success: true, data: event });
  } catch (error) {
    console.error("Error creating mice event:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
