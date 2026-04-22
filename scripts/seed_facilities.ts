
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Facilities (Pool & Terrace)...");

  // --- MICE / Espaces ---
  const miceSpaces = [
    { name: "Terrasse Panoramique", capacity: 50, hourlyRate: 150, description: "Vue sur la ville, idéal pour cocktails" },
    { name: "Salle de Banquet Royale", capacity: 200, hourlyRate: 500, description: "Grande salle pour mariages et gala" },
    { name: "Salle de Conférence A", capacity: 20, hourlyRate: 80, description: "Equipée pour réunions business" },
  ];

  for (const s of miceSpaces) {
    await prisma.miceSpace.upsert({
      where: { name: s.name },
      update: {},
      create: {
        name: s.name,
        capacity: s.capacity,
        hourlyRate: s.hourlyRate,
        description: s.description
      }
    });
  }

  // --- SPA / Wellness / Piscine ---
  const spaServices = [
    { name: "Accès Piscine (Journée)", duration: 480, price: 15, category: "OTHER" as any },
    { name: "Massage Suédois", duration: 60, price: 45, category: "MASSAGE" as any },
    { name: "Sauna & Hammam", duration: 30, price: 20, category: "SAUNA" as any },
    { name: "Coaching Privé (Gym)", duration: 60, price: 30, category: "GYM_TRAINING" as any },
  ];

  for (const s of spaServices) {
    await prisma.spaService.upsert({
      where: { name: s.name },
      update: {},
      create: {
        name: s.name,
        duration: s.duration,
        price: s.price,
        category: s.category
      }
    });
  }

  console.log("✅ Facilities seeded!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
