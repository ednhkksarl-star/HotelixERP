import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const services = await prisma.spaService.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, data: services });
  } catch (error) {
    console.error("Error fetching spa services:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, duration, price, category } = body;

    const service = await prisma.spaService.create({
      data: {
        name,
        duration: parseInt(duration),
        price,
        category,
      },
    });

    return NextResponse.json({ success: true, data: service });
  } catch (error) {
    console.error("Error creating spa service:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
