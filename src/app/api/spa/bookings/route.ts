import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const bookings = await prisma.spaBooking.findMany({
      include: {
        service: true,
        client: true,
        therapist: true,
      },
      orderBy: { scheduledAt: "desc" },
    });

    return NextResponse.json({ success: true, data: bookings });
  } catch (error) {
    console.error("Error fetching spa bookings:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { serviceId, clientId, therapistId, scheduledAt, notes } = body;

    const booking = await prisma.spaBooking.create({
      data: {
        serviceId,
        clientId,
        therapistId,
        scheduledAt: new Date(scheduledAt),
        notes,
      },
    });

    return NextResponse.json({ success: true, data: booking });
  } catch (error) {
    console.error("Error creating spa booking:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
