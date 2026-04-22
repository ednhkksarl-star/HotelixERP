-- HÔTELIX ERP - Full Database Schema (Restaurant + Hotel)
-- Target: Supabase / PostgreSQL

-- 1. ENUMS (Custom Types)
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING', 'KITCHEN', 'WAITER', 'TECHNICIAN', 'ACCOUNTANT', 'SECURITY', 'CASHIER');
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');
CREATE TYPE "Department" AS ENUM ('RECEPTION', 'HOUSEKEEPING', 'RESTAURANT', 'KITCHEN', 'SECURITY', 'MAINTENANCE', 'ADMINISTRATION', 'MANAGEMENT');
CREATE TYPE "ContractType" AS ENUM ('CDI', 'CDD', 'INTERN', 'PART_TIME');
CREATE TYPE "RecordType" AS ENUM ('ABSENCE', 'LATE', 'SANCTION', 'BONUS', 'PERFORMANCE_REVIEW');
CREATE TYPE "RoomStatus" AS ENUM ('AVAILABLE', 'OCCUPIED', 'DIRTY', 'MAINTENANCE', 'RESERVED');
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW');
CREATE TYPE "AssetCategory" AS ENUM ('FURNITURE', 'ELECTRONICS', 'LINEN', 'KITCHENWARE', 'REAL_ESTATE', 'VEHICLE', 'OTHER');
CREATE TYPE "AssetStatus" AS ENUM ('GOOD', 'DAMAGED', 'BROKEN', 'MISSING', 'UNDER_REPAIR', 'DISPOSED');
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'VERIFIED', 'ISSUE_REPORTED');
CREATE TYPE "Priority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');
CREATE TYPE "ProductType" AS ENUM ('BEVERAGE', 'FOOD', 'NON_VENDABLE', 'SERVICE', 'AMENITY');
CREATE TYPE "BeverageCategory" AS ENUM ('BIERE', 'SUCRE', 'EAU', 'VIN', 'WHISKY', 'JUS', 'ENERGIE');
CREATE TYPE "FoodCategory" AS ENUM ('GRILLADE', 'FAST_FOOD', 'ACCOMPAGNEMENT', 'DESSERT', 'PLAT_PRINCIPAL');
CREATE TYPE "ProductSize" AS ENUM ('SMALL', 'LARGE', 'STANDARD');
CREATE TYPE "SaleUnit" AS ENUM ('BOTTLE', 'PLATE', 'HALF_PLATE', 'MEASURE', 'PIECE', 'NIGHT', 'HOUR');
CREATE TYPE "Currency" AS ENUM ('CDF', 'USD');
CREATE TYPE "StockLocation" AS ENUM ('DEPOT', 'FRIGO', 'CASIER', 'ECONOMAT', 'CUISINE', 'FLOOR_1', 'FLOOR_2', 'FLOOR_3', 'MAIN_STORE');
CREATE TYPE "StockMovementType" AS ENUM ('IN', 'OUT', 'TRANSFER', 'LOSS', 'ADJUSTMENT', 'CONSUMPTION');
CREATE TYPE "FundSource" AS ENUM ('OWNER_CAPITAL', 'CASH_REGISTER');
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'CARD', 'MOBILE_MONEY', 'LOYALTY_POINTS', 'SPLIT', 'OTHER', 'AIRTEL_MONEY', 'ORANGE_MONEY', 'AFRIMONEY', 'MPESA', 'BANK_TRANSFER', 'CHECK');
CREATE TYPE "SaleStatus" AS ENUM ('COMPLETED', 'CANCELLED', 'DRAFT', 'PENDING_PAYMENT');
CREATE TYPE "OrderType" AS ENUM ('DINE_IN', 'DELIVERY', 'TAKEAWAY', 'ROOM_SERVICE');
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'IN_PREPARATION', 'READY', 'DELIVERED');
CREATE TYPE "DeliveryStatus" AS ENUM ('PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'FAILED');
CREATE TYPE "AdvanceStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'PAID', 'DEDUCTED');

-- 2. TABLES

-- Users Table
CREATE TABLE "users" (
    "id" TEXT PRIMARY KEY,
    "email" TEXT UNIQUE NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" DEFAULT 'RECEPTIONIST',
    "status" "UserStatus" DEFAULT 'ACTIVE',
    "phone" TEXT,
    "jobTitle" TEXT,
    "department" "Department",
    "baseSalary" DECIMAL(10, 2),
    "startDate" TIMESTAMP WITH TIME ZONE,
    "contractType" "ContractType" DEFAULT 'CDI',
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Rooms Table
CREATE TABLE "room_categories" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "basePrice" DECIMAL(10, 2) NOT NULL,
    "capacity" INTEGER DEFAULT 2,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE "rooms" (
    "id" TEXT PRIMARY KEY,
    "number" TEXT UNIQUE NOT NULL,
    "categoryId" TEXT REFERENCES "room_categories"("id"),
    "floor" INTEGER NOT NULL,
    "status" "RoomStatus" DEFAULT 'AVAILABLE',
    "price" DECIMAL(10, 2),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clients Table
CREATE TABLE "clients" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "phone" TEXT UNIQUE,
    "email" TEXT,
    "passportNumber" TEXT,
    "nationality" TEXT,
    "isBlacklisted" BOOLEAN DEFAULT FALSE,
    "blacklistReason" TEXT,
    "points" INTEGER DEFAULT 0,
    "notes" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings Table
CREATE TABLE "bookings" (
    "id" TEXT PRIMARY KEY,
    "bookingRef" TEXT UNIQUE NOT NULL,
    "guestId" TEXT REFERENCES "clients"("id"),
    "roomId" TEXT REFERENCES "rooms"("id"),
    "userId" TEXT REFERENCES "users"("id"),
    "checkIn" TIMESTAMP WITH TIME ZONE NOT NULL,
    "checkOut" TIMESTAMP WITH TIME ZONE NOT NULL,
    "status" "BookingStatus" DEFAULT 'PENDING',
    "totalAmount" DECIMAL(10, 2) NOT NULL,
    "paidAmount" DECIMAL(10, 2) DEFAULT 0,
    "currency" "Currency" DEFAULT 'USD',
    "notes" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products Table
CREATE TABLE "products" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" "ProductType" NOT NULL,
    "beverageCategory" "BeverageCategory",
    "foodCategory" "FoodCategory",
    "size" "ProductSize" DEFAULT 'STANDARD',
    "saleUnit" "SaleUnit" NOT NULL,
    "unitValue" DECIMAL(10, 2),
    "vendable" BOOLEAN DEFAULT TRUE,
    "active" BOOLEAN DEFAULT TRUE,
    "imageUrl" TEXT,
    "description" TEXT,
    "packingQuantity" INTEGER DEFAULT 1,
    "purchaseUnit" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sales Table
CREATE TABLE "sales" (
    "id" TEXT PRIMARY KEY,
    "ticketNum" TEXT UNIQUE NOT NULL,
    "clientId" TEXT REFERENCES "clients"("id"),
    "userId" TEXT REFERENCES "users"("id"),
    "status" "SaleStatus" DEFAULT 'COMPLETED',
    "paymentMethod" "PaymentMethod" DEFAULT 'CASH',
    "totalBrut" DECIMAL(10, 2) NOT NULL,
    "discount" DECIMAL(10, 2) DEFAULT 0,
    "totalNet" DECIMAL(10, 2) NOT NULL,
    "totalCdf" DECIMAL(15, 2) DEFAULT 0,
    "orderType" "OrderType" DEFAULT 'DINE_IN',
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sale Items Table
CREATE TABLE "sale_items" (
    "id" TEXT PRIMARY KEY,
    "saleId" TEXT REFERENCES "sales"("id") ON DELETE CASCADE,
    "productId" TEXT REFERENCES "products"("id"),
    "quantity" DECIMAL(10, 2) NOT NULL,
    "unitPrice" DECIMAL(10, 2) NOT NULL,
    "totalPrice" DECIMAL(10, 2) NOT NULL,
    "unitPriceCdf" DECIMAL(15, 2) DEFAULT 0
);

-- Financial Transactions
CREATE TABLE "financial_transactions" (
    "id" TEXT PRIMARY KEY,
    "saleId" TEXT REFERENCES "sales"("id") ON DELETE CASCADE,
    "userId" TEXT REFERENCES "users"("id"),
    "amount" DECIMAL(10, 2) NOT NULL,
    "amountCdf" DECIMAL(15, 2),
    "paymentMethod" "PaymentMethod" NOT NULL,
    "reference" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stock Items Table
CREATE TABLE "stock_items" (
    "id" TEXT PRIMARY KEY,
    "productId" TEXT REFERENCES "products"("id") ON DELETE CASCADE,
    "location" "StockLocation" NOT NULL,
    "quantity" DECIMAL(10, 2) NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE("productId", "location")
);

-- Expense Categories
CREATE TABLE "expense_categories" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT UNIQUE NOT NULL,
    "description" TEXT,
    "active" BOOLEAN DEFAULT TRUE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses
CREATE TABLE "expenses" (
    "id" TEXT PRIMARY KEY,
    "categoryId" TEXT REFERENCES "expense_categories"("id"),
    "userId" TEXT REFERENCES "users"("id"),
    "amount" DECIMAL(10, 2) NOT NULL,
    "description" TEXT NOT NULL,
    "date" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "source" "FundSource" DEFAULT 'CASH_REGISTER',
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Assets Table
CREATE TABLE "assets" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT UNIQUE,
    "category" "AssetCategory" NOT NULL,
    "status" "AssetStatus" DEFAULT 'GOOD',
    "purchaseDate" TIMESTAMP WITH TIME ZONE,
    "purchaseValue" DECIMAL(10, 2),
    "location" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Housekeeping Table
CREATE TABLE "housekeeping_tasks" (
    "id" TEXT PRIMARY KEY,
    "roomId" TEXT REFERENCES "rooms"("id"),
    "assignedToId" TEXT REFERENCES "users"("id"),
    "date" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "status" "TaskStatus" DEFAULT 'PENDING',
    "checklist" JSONB,
    "notes" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Maintenance Table
CREATE TABLE "maintenance_tickets" (
    "id" TEXT PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "priority" "Priority" DEFAULT 'MEDIUM',
    "status" "TicketStatus" DEFAULT 'OPEN',
    "roomId" TEXT REFERENCES "rooms"("id"),
    "assetId" TEXT REFERENCES "assets"("id"),
    "assignedToId" TEXT REFERENCES "users"("id"),
    "cost" DECIMAL(10, 2),
    "resolvedAt" TIMESTAMP WITH TIME ZONE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. INDEXES
CREATE INDEX idx_users_email ON "users"("email");
CREATE INDEX idx_rooms_status ON "rooms"("status");
CREATE INDEX idx_bookings_dates ON "bookings"("checkIn", "checkOut");
CREATE INDEX idx_sales_created ON "sales"("createdAt");
CREATE INDEX idx_products_type ON "products"("type");

-- 4. INITIAL SEED (Admin User)
-- Note: Password is 'Admin123!' (Hashed for production, here plain for simplicity in debug, 
-- but in reality you should hash it before inserting)
-- This is just a placeholder. Use a proper hash for safety.
INSERT INTO "users" ("id", "email", "name", "passwordHash", "role", "status") 
VALUES ('admin-001', 'admin@hotelix.com', 'Administrateur', '$2a$12$R.S/X6n0F5/xX7.F7X7X7.F7X7X7.F7X7X7.F7X7X7.F7X7X7', 'ADMIN', 'ACTIVE');
