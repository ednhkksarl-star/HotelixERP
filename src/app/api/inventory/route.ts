import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

// GET: List Inventory Sessions
export async function GET() {
    try {
        console.log("🔍 [API] GET /api/inventory - Starting request");

        const session = await getServerSession(authOptions);
        console.log("👤 [API] Session:", session ? "Authenticated" : "No Session");

        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        console.log("📦 [API] Fetching inventory sessions...");
        
        const sessions = await prisma.inventorySession.findMany({
            include: {
                user: {
                    select: { name: true }
                }
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 20
        });

        console.log(`📦 [API] Fetched ${sessions?.length || 0} sessions`);

        return NextResponse.json({ success: true, data: sessions });
    } catch (error: any) {
        console.error("❌ [API] Inventory GET Error CRITICAL:", error);
        return NextResponse.json({
            error: "Internal Server Error",
            details: error.message
        }, { status: 500 });
    }
}

// POST: Start a new Inventory Session
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        // Check if there is already an open session
        const openSession = await prisma.inventorySession.findFirst({
            where: { status: 'OPEN' }
        });

        if (openSession) {
            return NextResponse.json({
                success: true,
                data: openSession,
                message: "Session already open"
            });
        }

        // Get all active products with their stock items
        const products = await prisma.product.findMany({
            where: { active: true },
            include: {
                stockItems: true
            }
        });

        // Create new session
        const newSession = await prisma.inventorySession.create({
            data: {
                userId: (session.user as any).id,
                status: 'OPEN'
            }
        });

        // Create Inventory Items for every product location that exists
        for (const p of products || []) {
            for (const stock of p.stockItems || []) {
                if (Number(stock.quantity) > 0) {
                    await prisma.inventoryItem.create({
                        data: {
                            sessionId: newSession.id,
                            productId: p.id,
                            location: stock.location,
                            expectedQuantity: stock.quantity,
                            actualQuantity: 0,
                            variance: 0
                        }
                    });
                }
            }
        }

        return NextResponse.json({ success: true, data: newSession });
    } catch (error: any) {
        console.error("Inventory POST Error:", error);
        return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
    }
}

// PUT: Close Session / Submit Counts
export async function PUT(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { sessionId, counts } = body; // counts = [{ productId, location, actualQuantity }]

        if (!sessionId || !counts) return NextResponse.json({ error: "Missing data" }, { status: 400 });

        // Iterate through counts and update inventory items
        for (const count of counts) {
            // Find item in snapshot
            const item = await prisma.inventoryItem.findFirst({
                where: {
                    sessionId: sessionId,
                    productId: count.productId,
                    location: count.location
                }
            });

            if (item) {
                const variance = count.actualQuantity - Number(item.expectedQuantity);

                // Update inventory item
                await prisma.inventoryItem.update({
                    where: { id: item.id },
                    data: {
                        actualQuantity: count.actualQuantity,
                        variance: variance
                    }
                });

                // Handle Stock Movements and Updates
                if (variance < 0) {
                    // LOSS
                    await prisma.stockMovement.create({
                        data: {
                            productId: count.productId,
                            type: "LOSS",
                            quantity: Math.abs(variance),
                            fromLocation: count.location,
                            reason: `Perte Inventaire #${sessionId.slice(-4)}`,
                            userId: (session.user as any).id
                        }
                    });
                } else if (variance > 0) {
                    // ADJUSTMENT (Surplus)
                    await prisma.stockMovement.create({
                        data: {
                            productId: count.productId,
                            type: "ADJUSTMENT",
                            quantity: variance,
                            toLocation: count.location,
                            reason: `Surplus Inventaire #${sessionId.slice(-4)}`,
                            userId: (session.user as any).id
                        }
                    });
                }

                // Update real stock if variance exists
                if (variance !== 0) {
                    await prisma.stockItem.updateMany({
                        where: {
                            productId: count.productId,
                            location: count.location
                        },
                        data: {
                            quantity: count.actualQuantity
                        }
                    });
                }
            }
        }

        // Close Session
        const closedSession = await prisma.inventorySession.update({
            where: { id: sessionId },
            data: { status: 'CLOSED' }
        });

        return NextResponse.json({ success: true, data: closedSession });

    } catch (error: any) {
        console.error("Inventory PUT Error:", error);
        return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
    }
}
