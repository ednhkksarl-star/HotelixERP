import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { PrismaClient, UserRole, Department, ContractType, RoomStatus, BookingStatus, AssetCategory, AssetStatus, TaskStatus, Priority, TicketStatus, ProductType, BeverageCategory, FoodCategory, ProductSize, SaleUnit, Currency, StockLocation, StockMovementType, FundSource, PaymentMethod, SaleStatus, OrderType, OrderStatus, DeliveryStatus, PrefCategory, AdjustmentType, SpaCategory } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";

const prisma = new PrismaClient() as any;

async function main() {
  console.log("🚀 Démarrage du seed complet de l'application HÔTELIX...");
  const today = new Date();

  // 1. --- UTILISATEURS ---
  console.log("👥 Création des utilisateurs...");
  const password = await hashPassword("Admin123!");
  
  // Create default admin user (admin@resto.pos) for backward compatibility
  const adminEmail = "admin@resto.pos";
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Admin Legacy",
      passwordHash: password,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  const usersData = [
    { email: "admin@hotelix.com", name: "Marc Admin", role: UserRole.ADMIN, department: Department.ADMINISTRATION },
    { email: "manager@hotelix.com", name: "Sophie Manager", role: UserRole.MANAGER, department: Department.MANAGEMENT },
    { email: "reception@hotelix.com", name: "Julie Réception", role: UserRole.RECEPTIONIST, department: Department.RECEPTION },
    { email: "housekeeping@hotelix.com", name: "Marie Clean", role: UserRole.HOUSEKEEPING, department: Department.HOUSEKEEPING },
    { email: "chef@hotelix.com", name: "Pierre Chef", role: UserRole.KITCHEN, department: Department.KITCHEN },
    { email: "waiter@hotelix.com", name: "Jean Serveur", role: UserRole.WAITER, department: Department.RESTAURANT },
    { email: "tech@hotelix.com", name: "Luc Tech", role: UserRole.TECHNICIAN, department: Department.MAINTENANCE },
    { email: "accountant@hotelix.com", name: "Anne Compta", role: UserRole.ACCOUNTANT, department: Department.ADMINISTRATION },
  ];

  const users: any = {};
  for (const u of usersData) {
    users[u.role] = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        passwordHash: password,
        role: u.role,
        status: "ACTIVE",
        department: u.department,
        jobTitle: u.role.toString(),
        startDate: new Date(),
        contractType: ContractType.CDI,
        baseSalary: 500,
      },
    });
  }

  // 2. --- ESPACES DE VENTE ---
  console.log("📍 Création des espaces de vente...");
  const spacesData = [
    { name: "Restaurant Principal", description: "Salle principale du restaurant" },
    { name: "VIP Lounge", description: "Espace privé premium" },
    { name: "Terrasse Piscine", description: "Espace extérieur près de la piscine" },
    { name: "Bar Panoramique", description: "Bar au dernier étage" },
  ];

  const spaces: any = {};
  for (const s of spacesData) {
    spaces[s.name] = await prisma.saleSpace.upsert({
      where: { name: s.name },
      update: {},
      create: { name: s.name, description: s.description, active: true },
    });
  }

  // 3. --- CATÉGORIES DE CHAMBRES & CHAMBRES ---
  console.log("🏨 Création des catégories de chambres et des chambres...");
  const categoriesData = [
    { name: "Standard Double", basePrice: 80, capacity: 2, description: "Chambre confortable pour deux personnes" },
    { name: "Deluxe King", basePrice: 120, capacity: 2, description: "Grande chambre avec lit King size" },
    { name: "Suite Junior", basePrice: 180, capacity: 3, description: "Suite avec petit coin salon" },
    { name: "Suite Présidentielle", basePrice: 450, capacity: 4, description: "Le luxe absolu avec vue panoramique" },
  ];

  const categories: any = {};
  for (const c of categoriesData) {
    categories[c.name] = await prisma.roomCategory.upsert({
      where: { id: `cat-${c.name.toLowerCase().replace(" ", "-")}` }, // Stable ID for seeding
      update: {},
      create: { 
        id: `cat-${c.name.toLowerCase().replace(" ", "-")}`,
        name: c.name, 
        basePrice: c.basePrice, 
        capacity: c.capacity, 
        description: c.description 
      },
    });
  }

  const roomsData = [
    { number: "101", category: "Standard Double", floor: 1 },
    { number: "102", category: "Standard Double", floor: 1 },
    { number: "103", category: "Standard Double", floor: 1 },
    { number: "104", category: "Deluxe King", floor: 1 },
    { number: "201", category: "Deluxe King", floor: 2 },
    { number: "202", category: "Deluxe King", floor: 2 },
    { number: "203", category: "Suite Junior", floor: 2 },
    { number: "301", category: "Suite Junior", floor: 3 },
    { number: "302", category: "Suite Présidentielle", floor: 3 },
  ];

  const rooms: any = {};
  for (const r of roomsData) {
    rooms[r.number] = await prisma.room.upsert({
      where: { number: r.number },
      update: {},
      create: {
        number: r.number,
        floor: r.floor,
        categoryId: categories[r.category].id,
        status: RoomStatus.AVAILABLE,
        price: categories[r.category].basePrice,
      },
    });
  }

  // 4. --- CLIENTS ---
  console.log("👤 Création des clients...");
  const clientsData = [
    { name: "Jean Dupont", email: "jean.dupont@email.com", phone: "+243810000001", nationality: "Congolaise", points: 150 },
    { name: "Alice Smith", email: "alice.smith@email.com", phone: "+243810000002", nationality: "Américaine", points: 500 },
    { name: "Robert Martin", email: "robert.martin@email.com", phone: "+243810000003", nationality: "Française", points: 0 },
    { name: "Fatima Diallo", email: "fatima.diallo@email.com", phone: "+243810000004", nationality: "Sénégalaise", points: 2100 },
    { name: "Hans Müller", email: "hans.muller@email.com", phone: "+243810000005", nationality: "Allemande", points: 75 },
  ];

  const clients: any = [];
  for (const c of clientsData) {
    const client = await prisma.client.upsert({
      where: { phone: c.phone },
      update: {},
      create: {
        name: c.name,
        email: c.email,
        phone: c.phone,
        nationality: c.nationality,
        points: c.points,
      },
    });
    clients.push(client);
    
    // Preferences for some clients
    if (c.name === "Alice Smith") {
      const existingPref = await prisma.guestPreference.findFirst({ where: { clientId: client.id, category: PrefCategory.DIETARY } });
      if (!existingPref) {
        await prisma.guestPreference.create({
          data: {
            clientId: client.id,
            category: PrefCategory.DIETARY,
            value: "Végétarienne",
            priority: Priority.HIGH,
          }
        });
      }
    }
  }

  // 5. --- MÉTA-DONNÉES PRODUITS ---
  console.log("📂 Création des métadonnées produits...");
  const productTypeMetadata = [
    { code: "BEVERAGE", label: "Boisson", labelEn: "Beverage" },
    { code: "FOOD", label: "Nourriture", labelEn: "Food" },
    { code: "SERVICE", label: "Service", labelEn: "Service" },
    { code: "AMENITY", label: "Équipement", labelEn: "Amenity" },
    { code: "NON_VENDABLE", label: "Non Vendable", labelEn: "Non-Sellable" },
  ];

  for (const type of productTypeMetadata) {
    await prisma.productTypeMetadata.upsert({
      where: { code: type.code },
      update: {},
      create: type,
    });
  }

  const categoryMetadata = [
    { code: "BIERE", productType: "BEVERAGE", label: "Bière" },
    { code: "SUCRE", productType: "BEVERAGE", label: "Soft Drink" },
    { code: "EAU", productType: "BEVERAGE", label: "Eau" },
    { code: "VIN", productType: "BEVERAGE", label: "Vin" },
    { code: "GRILLADE", productType: "FOOD", label: "Grillade" },
    { code: "PLAT_PRINCIPAL", productType: "FOOD", label: "Plat Principal" },
    { code: "SPA", productType: "SERVICE", label: "Soins SPA" },
    { code: "MICE", productType: "SERVICE", label: "Événements" },
  ];

  for (const cat of categoryMetadata) {
    await prisma.categoryMetadata.upsert({
      where: { code: cat.code },
      update: {},
      create: cat,
    });
  }

  // 6. --- PRODUITS ---
  console.log("🍽️  Création des produits...");
  const productsData = [
    { name: "Primus 72cl", type: ProductType.BEVERAGE, bevCat: BeverageCategory.BIERE, unit: SaleUnit.BOTTLE, price: 3, cost: 1.5, stock: 240 },
    { name: "Coca-Cola 33cl", type: ProductType.BEVERAGE, bevCat: BeverageCategory.SUCRE, unit: SaleUnit.BOTTLE, price: 1.5, cost: 0.7, stock: 480 },
    { name: "Eau Vive 1.5L", type: ProductType.BEVERAGE, bevCat: BeverageCategory.EAU, unit: SaleUnit.BOTTLE, price: 1, cost: 0.4, stock: 600 },
    { name: "Poulet Braisé", type: ProductType.FOOD, foodCat: FoodCategory.PLAT_PRINCIPAL, unit: SaleUnit.PLATE, price: 15, cost: 6, stock: 50 },
    { name: "Frites Maison", type: ProductType.FOOD, foodCat: FoodCategory.ACCOMPAGNEMENT, unit: SaleUnit.PLATE, price: 5, cost: 1.5, stock: 100 },
    { name: "Château Margaux", type: ProductType.BEVERAGE, bevCat: BeverageCategory.VIN, unit: SaleUnit.BOTTLE, price: 150, cost: 80, stock: 12 },
  ];

  const products: any = [];
  for (const p of productsData) {
    const product = await prisma.product.upsert({
      where: { id: `prod-${p.name.toLowerCase().replace(" ", "-")}` },
      update: {},
      create: {
        id: `prod-${p.name.toLowerCase().replace(" ", "-")}`,
        name: p.name,
        type: p.type,
        beverageCategory: p.bevCat,
        foodCategory: p.foodCat,
        saleUnit: p.unit,
        active: true,
        vendable: true,
      },
    });
    // Add price to the product object for easier access during seeding
    (product as any).price = p.price;
    products.push(product);

    // Prices for each space
    for (const spaceName in spaces) {
      const multiplier = spaceName === "VIP Lounge" ? 1.5 : 1.0;
      await prisma.productPrice.upsert({
        where: {
          productId_spaceId_forUnit: {
            productId: product.id,
            spaceId: spaces[spaceName].id,
            forUnit: p.unit,
          }
        },
        update: {
          priceUsd: p.price * multiplier,
          priceCdf: p.price * multiplier * 2850,
        },
        create: {
          productId: product.id,
          spaceId: spaces[spaceName].id,
          priceUsd: p.price * multiplier,
          priceCdf: p.price * multiplier * 2850,
          forUnit: p.unit,
        }
      });
    }

    // Costs
    await prisma.productCost.upsert({
      where: {
        productId_forUnit: {
          productId: product.id,
          forUnit: p.unit,
        }
      },
      update: {
        unitCostUsd: p.cost,
        unitCostCdf: p.cost * 2850,
      },
      create: {
        productId: product.id,
        unitCostUsd: p.cost,
        unitCostCdf: p.cost * 2850,
        forUnit: p.unit,
      }
    });

    // Stock
    await prisma.stockItem.upsert({
      where: {
        productId_location: {
          productId: product.id,
          location: "DEPOT",
        }
      },
      update: {
        quantity: p.stock,
      },
      create: {
        productId: product.id,
        location: "DEPOT",
        quantity: p.stock,
      }
    });
  }

  // 7. --- TAUX DE CHANGE ---
  console.log("💱 Création du taux de change...");
  await prisma.exchangeRate.upsert({
    where: { id: "current-rate" },
    update: { rateUsdToCdf: 2850, active: true },
    create: { id: "current-rate", rateUsdToCdf: 2850, active: true },
  });

  // 8. --- RÉSERVATIONS (BOOKINGS) ---
  console.log("📅 Création des réservations...");
  
  // Réservation passée
  const pastCheckIn = new Date(2026, 2, 5);
  const pastCheckOut = new Date(2026, 2, 8);
  
  await prisma.booking.upsert({
    where: { bookingRef: "BK-2026-001" },
    update: {},
    create: {
      bookingRef: "BK-2026-001",
      guest: { connect: { id: clients[0].id } },
      room: { connect: { id: rooms["101"].id } },
      createdBy: { connect: { id: users[UserRole.RECEPTIONIST].id } },
      checkIn: pastCheckIn,
      checkOut: pastCheckOut,
      status: "CHECKED_OUT",
      totalAmount: 240,
      paidAmount: 240,
      createdAt: new Date(2026, 2, 1)
    }
  });

  // Réservation actuelle (Occupée)
  const currentCheckIn = new Date(2026, 2, 19);
  const currentCheckOut = new Date(2026, 2, 24);
  
  const activeBooking = await prisma.booking.upsert({
    where: { bookingRef: "BK-2026-002" },
    update: {},
    create: {
      bookingRef: "BK-2026-002",
      guest: { connect: { id: clients[1].id } },
      room: { connect: { id: rooms["302"].id } },
      createdBy: { connect: { id: users[UserRole.RECEPTIONIST].id } },
      checkIn: currentCheckIn,
      checkOut: currentCheckOut,
      status: "CHECKED_IN",
      totalAmount: 1350,
      paidAmount: 500,
      createdAt: new Date(2026, 2, 15)
    }
  });
  
  await prisma.room.update({
    where: { id: rooms["302"].id },
    data: { status: "OCCUPIED" }
  });

  // Réservation future
  const futureCheckIn = new Date(2026, 2, 26);
  const futureCheckOut = new Date(2026, 3, 2);
  
  await prisma.booking.upsert({
    where: { bookingRef: "BK-2026-003" },
    update: {},
    create: {
      bookingRef: "BK-2026-003",
      guest: { connect: { id: clients[3].id } },
      room: { connect: { id: rooms["203"].id } },
      createdBy: { connect: { id: users[UserRole.RECEPTIONIST].id } },
      checkIn: futureCheckIn,
      checkOut: futureCheckOut,
      status: "CONFIRMED",
      totalAmount: 900,
      paidAmount: 200,
      createdAt: new Date(2026, 2, 20)
    }
  });

  // 9. --- VENTES (SALES) & TRANSACTIONS ---
  console.log("💰 Création des ventes et transactions...");
  for (let i = 0; i < 50; i++) {
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    const qty = Math.floor(Math.random() * 5) + 1;
    const total = Number(randomProduct.price) * qty;
    const ticketNum = `TK-2026-${1000 + i}`;

    // Concentrer les ventes sur Mars 2026
    const saleDate = new Date(2026, 2, Math.floor(Math.random() * 20) + 1); // Random day in March 2026

    const sale = await prisma.sale.upsert({
      where: { ticketNum: ticketNum },
      update: {},
      create: {
        ticketNum: ticketNum,
        user: { connect: { id: users[UserRole.WAITER].id } },
        client: { connect: { id: clients[i % clients.length].id } },
        status: "COMPLETED",
        totalBrut: total,
        totalNet: total,
        totalCdf: total * 2850,
        createdAt: saleDate,
        items: {
          create: {
            productId: randomProduct.id,
            quantity: qty,
            unitPrice: randomProduct.price,
            totalPrice: total,
          }
        },
        transactions: {
          create: {
            amount: total,
            amountCdf: total * 2850,
            paymentMethod: i % 3 === 0 ? "CARD" : "CASH",
            user: { connect: { id: users[UserRole.WAITER].id } },
            createdAt: saleDate,
          }
        }
      }
    });

    // Create Kitchen Order for food if it doesn't exist
    if (randomProduct.type === ProductType.FOOD) {
      const existingOrder = await prisma.kitchenOrder.findFirst({ where: { saleId: sale.id } });
      if (!existingOrder) {
        await prisma.kitchenOrder.create({
          data: {
            saleId: sale.id,
            status: i % 5 === 0 ? "PENDING" : "DELIVERED",
            priority: 1,
            createdAt: saleDate,
          }
        });
      }
    }
  }

  // 14. --- MOUVEMENTS DE STOCK & INVESTISSEMENTS ---
  console.log("📦 Création des mouvements de stock et investissements...");
  const existingInv = await prisma.investment.findFirst({ where: { description: "Approvisionnement mensuel Mars" } });
  if (!existingInv) {
    const investment = await prisma.investment.create({
      data: {
        description: "Approvisionnement mensuel Mars",
        totalAmount: 5000,
        vendableAmount: 4000,
        nonVendableAmount: 1000,
        expectedRevenue: 7500,
        expectedProfit: 2500,
        userId: users[UserRole.ADMIN].id,
        source: "OWNER_CAPITAL",
      }
    });

    for (const product of products) {
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          type: "IN",
          quantity: 100,
          toLocation: "DEPOT",
          reason: "Nouvel arrivage",
          userId: users[UserRole.ADMIN].id,
          investmentId: investment.id,
        }
      });

      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          type: "TRANSFER",
          quantity: 20,
          fromLocation: "DEPOT",
          toLocation: "FRIGO",
          reason: "Réapprovisionnement bar",
          userId: users[UserRole.WAITER].id,
        }
      });
    }
  }

  // 10. --- TÂCHES & TICKETS ---
  console.log("🧹 Création des tâches et tickets...");
  // Housekeeping tasks
  const housekeepingTasks = [
    { roomNum: "101", type: "CLEANING", priority: "MEDIUM", status: "PENDING", notes: "Nettoyage standard requis" },
    { roomNum: "102", type: "DEEP_CLEANING", priority: "HIGH", status: "PENDING", notes: "Nettoyage approfondi avant arrivée VIP" },
    { roomNum: "103", type: "CLEANING", priority: "LOW", status: "IN_PROGRESS", notes: "En cours de nettoyage" },
    { roomNum: "104", type: "MAINTENANCE", priority: "MEDIUM", status: "PENDING", notes: "Vérifier les ampoules" },
    { roomNum: "201", type: "CLEANING", priority: "MEDIUM", status: "COMPLETED", notes: "Prête pour occupation" },
  ];

  for (const t of housekeepingTasks) {
    const existingTask = await prisma.housekeepingTask.findFirst({ 
      where: { 
        room: { number: t.roomNum }, 
        type: t.type,
        status: t.status as any
      } 
    });

    if (!existingTask) {
      await prisma.housekeepingTask.create({
        data: {
          room: { connect: { number: t.roomNum } },
          type: t.type,
          priority: t.priority as any,
          status: t.status as any,
          assignee: { connect: { id: users[UserRole.HOUSEKEEPING].id } },
          notes: t.notes
        }
      });
    }
  }

  // Maintenance
  const existingTicket = await prisma.maintenanceTicket.findFirst({ where: { title: "Climatisation bruyante" } });
  if (!existingTicket) {
    await prisma.maintenanceTicket.create({
      data: {
        title: "Climatisation bruyante",
        description: "Le client de la 201 se plaint du bruit de la clim",
        priority: "HIGH",
        status: "OPEN",
        room: { connect: { id: rooms["201"].id } },
        assignee: { connect: { id: users[UserRole.TECHNICIAN].id } },
      }
    });
  }

  // 11. --- DÉPENSES ---
  console.log("💸 Création des dépenses...");
  const expenseCategories = [
    { name: "Fournitures Bureau", description: "Papier, stylos, etc." },
    { name: "Maintenance & Réparations", description: "Plomberie, électricité" },
    { name: "Marketing", description: "Publicité, réseaux sociaux" },
    { name: "Utilités", description: "Eau, électricité, internet" },
    { name: "Alimentation", description: "Achats cuisine et bar" },
  ];

  const categoriesMap: any = {};
  for (const cat of expenseCategories) {
    categoriesMap[cat.name] = await prisma.expenseCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: cat
    });
  }

  const expensesData = [
    { description: "Achat de rames de papier", amount: 45, category: "Fournitures Bureau" },
    { description: "Réparation fuite salle de bain 101", amount: 120, category: "Maintenance & Réparations" },
    { description: "Facture Internet Fibre Mars", amount: 250, category: "Utilités" },
    { description: "Campagne Facebook Mars", amount: 500, category: "Marketing" },
    { description: "Réapprovisionnement Boissons", amount: 1500, category: "Alimentation" },
    { description: "Achat uniformes nouveaux employés", amount: 350, category: "Fournitures Bureau" },
    { description: "Maintenance Ascenseur", amount: 400, category: "Maintenance & Réparations" },
  ];

  for (const exp of expensesData) {
    const expDate = new Date();
    expDate.setDate(Math.floor(Math.random() * 20) + 1); // Random day in current month

    await prisma.expense.create({
      data: {
        description: exp.description,
        amount: exp.amount,
        date: expDate,
        category: { connect: { id: categoriesMap[exp.category].id } },
        user: { connect: { id: users[UserRole.ADMIN].id } },
        source: "CASH_REGISTER",
      }
    });
  }

  // 12. --- MICE & SPA ---
  console.log("🧖 Création du SPA et MICE...");
  const spaService = await prisma.spaService.upsert({
    where: { name: "Massage Suédois" },
    update: {},
    create: { name: "Massage Suédois", duration: 60, price: 50, category: "MASSAGE" }
  });

  const existingSpaBooking = await prisma.spaBooking.findFirst({ where: { serviceId: spaService.id, status: "PENDING" } });
  if (!existingSpaBooking) {
    await prisma.spaBooking.create({
      data: {
        service: { connect: { id: spaService.id } },
        client: { connect: { id: clients[0].id } },
        scheduledAt: new Date(today.getTime() + 3600000 * 24), // Tomorrow
        status: "PENDING",
      }
    });
  }

  const miceSpace = await prisma.miceSpace.upsert({
    where: { name: "Salle de Conférence A" },
    update: {},
    create: { name: "Salle de Conférence A", capacity: 50, hourlyRate: 100 }
  });

  const existingMiceEvent = await prisma.miceEvent.findFirst({ where: { name: "Séminaire Tech" } });
  if (!existingMiceEvent) {
    await prisma.miceEvent.create({
      data: {
        name: "Séminaire Tech",
        space: { connect: { id: miceSpace.id } },
        client: { connect: { id: clients[2].id } },
        manager: { connect: { id: users[UserRole.MANAGER].id } },
        startDate: new Date(today.getTime() + 3600000 * 48),
        endDate: new Date(today.getTime() + 3600000 * 56),
        status: "CONFIRMED",
        totalAmount: 800,
      }
    });
  }

  // 13. --- PARKING ---
  console.log("🚗 Création des places de parking...");
  const parkingSpots = [
    { number: "P01", type: "STANDARD", level: "RDC" },
    { number: "P02", type: "VIP", level: "RDC" },
    { number: "P03", type: "DISABLED", level: "RDC" },
    { number: "P04", type: "ELECTRIC", level: "RDC" },
    { number: "P05", type: "STANDARD", level: "RDC" },
    { number: "P06", type: "STANDARD", level: "RDC" },
    { number: "B01", type: "STANDARD", level: "Sous-sol 1" },
    { number: "B02", type: "STANDARD", level: "Sous-sol 1" },
    { number: "B03", type: "VIP", level: "Sous-sol 1" },
    { number: "B04", type: "ELECTRIC", level: "Sous-sol 1" },
  ];

  for (const s of parkingSpots) {
    await prisma.parkingSpot.upsert({
      where: { number: s.number },
      update: {},
      create: { 
        number: s.number, 
        type: s.type as any, 
        status: "AVAILABLE", 
        level: s.level 
      }
    });
  }

  // Assign one spot to the active guest
  await prisma.parkingSpot.update({
    where: { number: "P02" },
    data: {
      status: "OCCUPIED",
      client: { connect: { id: clients[1].id } },
      booking: { connect: { id: activeBooking.id } },
      vehiclePlate: "ABC-1234"
    }
  });

  // 15. --- FINANCE (Transactions & Payroll) ---
  console.log("💰 Création des données Finance...");
  // Salary advances
  await prisma.salaryAdvance.create({
    data: {
      user: { connect: { id: users[UserRole.WAITER].id } },
      amount: 50,
      reason: "Urgence familiale",
      status: "PAID",
      date: new Date()
    }
  });

  // 16. --- ASSETS & INVENTORY ---
  console.log("🛋️  Création des actifs...");
  const assetsData = [
    { name: "Téléviseur Samsung 55\"", category: "ELECTRONICS", location: "Chambre 302", price: 600, code: "AST-TV302" },
    { name: "Canapé Cuir", category: "FURNITURE", location: "Lobby", price: 1200, code: "AST-SOFA-LOBBY" },
    { name: "Machine Espresso", category: "KITCHENWARE", location: "Cuisine", price: 450, code: "AST-COFFEE-01" },
    { name: "Lit King Size", category: "FURNITURE", location: "Chambre 302", price: 850, code: "AST-BED-302" },
    { name: "Minibar", category: "ELECTRONICS", location: "Chambre 101", price: 150, code: "AST-MINIBAR-101" },
    { name: "Table de Conférence", category: "FURNITURE", location: "Salle MICE", price: 2100, code: "AST-TABLE-MICE" },
    { name: "Projecteur 4K", category: "ELECTRONICS", location: "Salle MICE", price: 1800, code: "AST-PROJ-01" },
    { name: "Climatiseur Split", category: "ELECTRONICS", location: "Chambre 201", price: 400, code: "AST-AC-201" },
    { name: "Lave-linge Industriel", category: "OTHER", location: "Buanderie", price: 3500, code: "AST-LAUNDRY-01" },
    { name: "Four à Pizza", category: "KITCHENWARE", location: "Cuisine", price: 2800, code: "AST-OVEN-PIZZA" },
    { name: "Véhicule Navette", category: "VEHICLE", location: "Parking", price: 25000, code: "AST-VAN-01" },
    { name: "Draps Satin (Lot de 50)", category: "LINEN", location: "Stock Linge", price: 1500, code: "AST-LINEN-50" },
    { name: "Serviettes Bain (Lot de 100)", category: "LINEN", location: "Stock Linge", price: 800, code: "AST-TOWEL-100" },
  ];

  for (const a of assetsData) {
    const existingAsset = await prisma.asset.findUnique({ where: { code: a.code } });
    if (!existingAsset) {
      await prisma.asset.create({
        data: {
          name: a.name,
          category: a.category as any,
          location: a.location,
          purchaseValue: a.price,
          purchaseDate: new Date(),
          status: "GOOD",
          code: a.code
        }
      });
    }
  }

  // 17. --- YIELD RULES ---
  console.log("📈 Création des règles de Yield...");
  await prisma.yieldRule.create({
    data: {
      name: "Haute Occupation (>80%)",
      minOccupancy: 80,
      priceAdjustment: 20,
      adjustmentType: "PERCENTAGE",
      isActive: true
    }
  });

  console.log("✅ Seed complet terminé avec succès !");
}

main()
  .catch((e) => {
    console.error("❌ Erreur lors du seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
