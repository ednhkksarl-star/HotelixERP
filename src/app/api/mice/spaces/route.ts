import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const spaces = await prisma.miceSpace.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, data: spaces });
  } catch (error) {
    console.error("Error fetching mice spaces:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, capacity, hourlyRate, description, equipment } = body;

    const space = await prisma.miceSpace.create({
      data: {
        name,
        capacity: parseInt(capacity),
        hourlyRate,
        description,
        equipment,
      },
    });

    return NextResponse.json({ success: true, data: space });
  } catch (error) {
    console.error("Error creating mice space:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
