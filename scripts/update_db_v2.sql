-- 1. EMPLOYEES (HR MODULE)
CREATE TABLE IF NOT EXISTS "employees" (
    "id" TEXT PRIMARY KEY DEFAULT 'EMP-' || lpad(floor(random() * 1000000)::text, 6, '0'),
    "name" TEXT NOT NULL,
    "email" TEXT UNIQUE,
    "phone" TEXT,
    "role" TEXT NOT NULL, -- ADMIN, RECEPTIONIST, WAITER, CHEF, HOUSEKEEPING, etc.
    "department" TEXT NOT NULL, -- Administration, Restaurant, Reception, Maintenance
    "status" TEXT DEFAULT 'ACTIVE', -- ACTIVE, LEAVE, TERMINATED
    "salary" DECIMAL(10,2) DEFAULT 0,
    "avatar" TEXT,
    "hiredAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. ASSETS & INVENTORY (ASSETS MODULE)
CREATE TABLE IF NOT EXISTS "assets" (
    "id" TEXT PRIMARY KEY DEFAULT 'AST-' || lpad(floor(random() * 1000000)::text, 6, '0'),
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL, -- Meubles, Électronique, Linge, Cuisine, Véhicules, etc.
    "location" TEXT NOT NULL, -- Chambre 101, Restaurant, Lobby, etc.
    "status" TEXT DEFAULT 'PERFECT', -- PERFECT, NEED_CLEANING, MAINTENANCE, BROKEN
    "value" DECIMAL(10,2) DEFAULT 0,
    "purchaseDate" TIMESTAMP WITH TIME ZONE,
    "description" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. FINANCE TRANSACTIONS (FINANCE MODULE)
-- This tracks expenses and other income not from direct sales
CREATE TABLE IF NOT EXISTS "finance_transactions" (
    "id" TEXT PRIMARY KEY DEFAULT 'TRX-' || lpad(floor(random() * 1000000)::text, 6, '0'),
    "type" TEXT NOT NULL, -- INCOME, EXPENSE
    "category" TEXT NOT NULL, -- Salary, Maintenance, Supplies, Utilities, Other
    "amount" DECIMAL(10,2) NOT NULL,
    "description" TEXT,
    "date" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT REFERENCES "users"("id"),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS (Row Level Security) for these new tables
ALTER TABLE "employees" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "assets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "finance_transactions" ENABLE ROW LEVEL SECURITY;

-- Create basic access policies (allow all for authenticated users for now)
CREATE POLICY "Allow all access for authenticated users on employees" ON "employees" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all access for authenticated users on assets" ON "assets" FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all access for authenticated users on finance_transactions" ON "finance_transactions" FOR ALL TO authenticated USING (true);
