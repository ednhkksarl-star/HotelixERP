import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const assets = await prisma.asset.findMany({
      orderBy: { name: "asc" }
    });

    return NextResponse.json({ success: true, data: assets });
  } catch (error: any) {
    console.error("Assets GET Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { name, category, location, status, purchaseValue, purchaseDate, code } = body;

    const asset = await prisma.asset.create({
      data: {
        name,
        category,
        location,
        status: status || "GOOD",
        purchaseValue: purchaseValue ? parseFloat(purchaseValue) : null,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        code: code || `AST-${Date.now().toString().slice(-6)}`
      }
    });

    return NextResponse.json({ success: true, data: asset });
  } catch (error: any) {
    console.error("Assets POST Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
