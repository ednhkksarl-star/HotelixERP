
import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import path from "path";

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function testConnection() {
  console.log("🚀 Testing database connection...");
  console.log("🔗 DATABASE_URL from .env.local:", process.env.DATABASE_URL?.replace(/:[^:@]+@/, ":****@"));

  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

  try {
    console.log("📡 Attempting prisma.$connect()...");
    await prisma.$connect();
    console.log("✅ Success! Database is reachable.");

    const userCount = await prisma.user.count();
    console.log(`📊 Number of users in database: ${userCount}`);

  } catch (error: any) {
    console.error("❌ Connection failed!");
    console.error("Code:", error.code);
    console.error("Message:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
