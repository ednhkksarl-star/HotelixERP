import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const tickets = await prisma.maintenanceTicket.findMany({
      include: {
        room: true,
        assignee: {
          select: { name: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json({ success: true, data: tickets });
  } catch (error: any) {
    console.error("Maintenance GET Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { title, description, priority, roomId, assignedToId } = body;

    const ticket = await prisma.maintenanceTicket.create({
      data: {
        title,
        description,
        priority,
        status: "OPEN",
        room: roomId ? { connect: { id: roomId } } : undefined,
        assignee: assignedToId ? { connect: { id: assignedToId } } : undefined
      }
    });

    // Update room status if linked
    if (roomId) {
      await prisma.room.update({
        where: { id: roomId },
        data: { status: "MAINTENANCE" }
      });
    }

    return NextResponse.json({ success: true, data: ticket });
  } catch (error: any) {
    console.error("Maintenance POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
