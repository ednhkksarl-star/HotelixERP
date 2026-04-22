import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ success: false, error: "Non authentifié" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const bookings = await prisma.booking.findMany({
      where: {
        ...(status && { status: status as any }),
      },
      include: {
        guest: true,
        room: { include: { category: true } },
      },
      orderBy: {
        checkIn: "desc",
      },
    });

    return NextResponse.json({ success: true, data: bookings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ success: false, error: "Non authentifié" }, { status: 401 });

    const body = await request.json();
    const { clientId, roomId, checkIn, checkOut, totalAmount, paidAmount, status } = body;

    const booking = await prisma.booking.create({
      data: {
        bookingRef: `BK-${Date.now().toString().slice(-6)}`,
        guest: { connect: { id: clientId } },
        room: { connect: { id: roomId } },
        createdBy: { connect: { id: (session.user as any).id } },
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
        totalAmount: parseFloat(totalAmount),
        paidAmount: parseFloat(paidAmount || 0),
        status: status || "CONFIRMED",
      },
    });

    // Update room status if checking in
    if (status === "CHECKED_IN") {
      await prisma.room.update({
        where: { id: roomId },
        data: { status: "OCCUPIED" }
      });
    }

    return NextResponse.json({ success: true, data: booking });
  } catch (error: any) {
    console.error("POST Booking Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
