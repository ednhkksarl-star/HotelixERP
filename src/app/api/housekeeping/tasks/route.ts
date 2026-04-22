import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

import { authOptions } from "@/lib/auth-options";
import { getServerSession } from "next-auth/next";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    console.log("🔍 [GET /api/housekeeping/tasks] Start");
    
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: "Non authentifié" }, { status: 401 });
    }

    // Using raw query to bypass out-of-sync Prisma Client cache in the running server process
    const tasks: any[] = await prisma.$queryRaw`
      SELECT 
        t.*, 
        json_build_object('id', r.id, 'number', r.number) as room,
        CASE WHEN u.id IS NOT NULL THEN json_build_object('name', u.name) ELSE NULL END as assignee
      FROM housekeeping_tasks t
      LEFT JOIN rooms r ON t."roomId" = r.id
      LEFT JOIN users u ON t."assignedToId" = u.id
      ORDER BY t."createdAt" DESC
    `;

    return NextResponse.json({ success: true, data: tasks });
  } catch (error: any) {
    console.error("❌ [GET /api/housekeeping/tasks] Raw query error:", error);
    // Fallback if raw query fails
    try {
       const fallbackTasks = await (prisma.housekeepingTask as any).findMany({
         include: { room: true }
       });
       return NextResponse.json({ success: true, data: fallbackTasks });
    } catch (fallbackError: any) {
       return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, assignedToId, type, priority, notes } = body;

    const newTask = await prisma.housekeepingTask.create({
      data: {
        roomId,
        assignedToId: assignedToId || null,
        type: type || "CLEANING",
        priority: priority || "MEDIUM",
        notes,
        status: "PENDING"
      }
    });

    return NextResponse.json({ success: true, data: newTask });
  } catch (error: any) {
    console.error("❌ [POST /api/housekeeping/tasks] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
