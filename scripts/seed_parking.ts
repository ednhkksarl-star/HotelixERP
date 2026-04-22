
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Parking Spots...");

  const spots = [
    { number: "P-001", type: "STANDARD", level: "Niveau 0", status: "AVAILABLE" },
    { number: "P-002", type: "STANDARD", level: "Niveau 0", status: "OCCUPIED", vehiclePlate: "ABC-1234" },
    { number: "P-003", type: "VIP", level: "Niveau 0", status: "RESERVED" },
    { number: "P-004", type: "DISABLED", level: "Niveau 0", status: "AVAILABLE" },
    { number: "P-101", type: "STANDARD", level: "Sous-sol 1", status: "AVAILABLE" },
    { number: "P-102", type: "ELECTRIC", level: "Sous-sol 1", status: "AVAILABLE" },
  ];

  for (const s of spots) {
    await prisma.parkingSpot.upsert({
      where: { number: s.number },
      update: {},
      create: {
        number: s.number,
        type: s.type as any,
        level: s.level,
        status: s.status as any,
        vehiclePlate: s.vehiclePlate || null
      }
    });
  }

  console.log("✅ Parking spots seeded!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
