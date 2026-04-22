/**
 * Prisma Seed Script - Module 2: Products
 * Creates default sale spaces and product categories
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Module 2: Products, Spaces & Categories...");

  // ============================================
  // Sale Spaces (VIP, Terrasse)
  // ============================================
  console.log("\n📍 Creating sale spaces...");

  const vipSpace = await prisma.saleSpace.upsert({
    where: { name: "VIP" },
    update: {},
    create: {
      name: "VIP",
      description: "Espace VIP avec service premium",
      active: true,
    },
  });
  console.log(`✅ Created space: ${vipSpace.name}`);

  const terrasseSpace = await prisma.saleSpace.upsert({
    where: { name: "Terrasse" },
    update: {},
    create: {
      name: "Terrasse",
      description: "Terrasse extérieure",
      active: true,
    },
  });
  console.log(`✅ Created space: ${terrasseSpace.name}`);

  // ============================================
  // Product Types (Metadata)
  // ============================================
  console.log("\n📂 Creating product types...");

  await prisma.productTypeMetadata.upsert({
    where: { code: "BEVERAGE" },
    update: {},
    create: { code: "BEVERAGE", label: "Boisson", labelEn: "Beverage", sortOrder: 1 }
  });

  await prisma.productTypeMetadata.upsert({
    where: { code: "FOOD" },
    update: {},
    create: { code: "FOOD", label: "Nourriture", labelEn: "Food", sortOrder: 2 }
  });

  // ============================================
  // Categories (Metadata)
  // ============================================
  console.log("\n📂 Creating categories...");

  // Beverages
  const softDrinks = await prisma.categoryMetadata.upsert({
    where: { code: "SOFT_DRINKS" },
    update: {},
    create: { code: "SOFT_DRINKS", label: "Boissons non alcoolisées", productType: "BEVERAGE" }
  });

  const alcohol = await prisma.categoryMetadata.upsert({
    where: { code: "ALCOHOL" },
    update: {},
    create: { code: "ALCOHOL", label: "Boissons alcoolisées", productType: "BEVERAGE" }
  });

  const hotDrinks = await prisma.categoryMetadata.upsert({
    where: { code: "HOT_DRINKS" },
    update: {},
    create: { code: "HOT_DRINKS", label: "Boissons chaudes", productType: "BEVERAGE" }
  });

  // Food
  const starters = await prisma.categoryMetadata.upsert({
    where: { code: "STARTERS" },
    update: {},
    create: { code: "STARTERS", label: "Entrées", productType: "FOOD" }
  });

  const mainCourses = await prisma.categoryMetadata.upsert({
    where: { code: "MAIN_COURSES" },
    update: {},
    create: { code: "MAIN_COURSES", label: "Plats principaux", productType: "FOOD" }
  });

  const desserts = await prisma.categoryMetadata.upsert({
    where: { code: "DESSERTS" },
    update: {},
    create: { code: "DESSERTS", label: "Desserts", productType: "FOOD" }
  });

  console.log("✅ Categories created/updated.");

  // ============================================
  // Sample Products
  // ============================================
  console.log("\n🍽️  Creating sample products...");

  const products = [
    {
      id: "prod-primus",
      name: "Primus 72cl",
      type: "BEVERAGE" as const,
      beverageCategory: "BIERE" as any,
      size: "LARGE" as const,
      saleUnit: "BOTTLE" as const,
      unitValue: 1,
      vendable: true,
      active: true,
      prices: [
        { spaceId: vipSpace.id, priceUsd: 3.5, priceCdf: 10000 },
        { spaceId: terrasseSpace.id, priceUsd: 2.5, priceCdf: 7000 }
      ],
      stock: [
        { location: "FRIGO" as const, quantity: 48 },
        { location: "DEPOT" as const, quantity: 120 }
      ]
    },
    {
      id: "prod-coke",
      name: "Coca-Cola 33cl",
      type: "BEVERAGE" as const,
      beverageCategory: "SUCRE" as any,
      size: "STANDARD" as const,
      saleUnit: "BOTTLE" as const,
      unitValue: 1,
      vendable: true,
      active: true,
      prices: [
        { spaceId: vipSpace.id, priceUsd: 1.5, priceCdf: 4500 },
        { spaceId: terrasseSpace.id, priceUsd: 1.0, priceCdf: 3000 }
      ],
      stock: [
        { location: "FRIGO" as const, quantity: 24 },
        { location: "CASIER" as const, quantity: 72 }
      ]
    },
    {
      id: "prod-poulet",
      name: "Poulet Braisé Entier",
      type: "FOOD" as const,
      foodCategory: "PLAT_PRINCIPAL" as any,
      size: "STANDARD" as const,
      saleUnit: "PLATE" as const,
      unitValue: 1,
      vendable: true,
      active: true,
      prices: [
        { spaceId: vipSpace.id, priceUsd: 25, priceCdf: 71250 },
        { spaceId: terrasseSpace.id, priceUsd: 20, priceCdf: 57000 }
      ],
      stock: [
        { location: "CUISINE" as const, quantity: 10 }
      ]
    }
  ];

  for (const p of products) {
    const createdProduct = await prisma.product.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        name: p.name,
        type: p.type,
        beverageCategory: p.beverageCategory,
        foodCategory: p.foodCategory,
        size: p.size,
        saleUnit: p.saleUnit,
        unitValue: p.unitValue,
        vendable: p.vendable,
        active: p.active,
      }
    });

    for (const price of p.prices) {
      await prisma.productPrice.upsert({
        where: {
          productId_spaceId_forUnit: {
            productId: createdProduct.id,
            spaceId: price.spaceId,
            forUnit: p.saleUnit
          }
        },
        update: {},
        create: {
          productId: createdProduct.id,
          spaceId: price.spaceId,
          priceUsd: price.priceUsd,
          priceCdf: price.priceCdf,
          forUnit: p.saleUnit
        }
      });
    }

    for (const s of p.stock) {
      await prisma.stockItem.upsert({
        where: {
          productId_location: {
            productId: createdProduct.id,
            location: s.location
          }
        },
        update: {
          quantity: s.quantity
        },
        create: {
          productId: createdProduct.id,
          location: s.location,
          quantity: s.quantity
        }
      });
    }
    console.log(`✅ Seeded product: ${p.name}`);
  }

  console.log("\n🚀 All products seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
