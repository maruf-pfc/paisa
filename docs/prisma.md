# 📘 **Prisma Documentation — Full Guide for Backend (NestJS + PostgreSQL + Prisma 7)**

Prisma ORM (v7+) uses a postgresql driver adapter (`@prisma/adapter-pg`) and a new configuration workflow.
This document explains:

- How Prisma works in this project
- Folder structure
- All Prisma commands
- Migrations
- Database configuration
- Using Prisma inside NestJS
- Best practices

## 📂 **Project Folder Structure (Backend)**

```txt
apps/server/
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── prisma.config.ts
├── src/
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   └── modules/ (users, auth, transactions, etc.)
│
└── .env
```

# 🧩 **How Prisma Works in This Project**

### 1. `schema.prisma`

Defines:

- Models
- Enums
- Database relationships
- Database provider

### 2. `prisma.config.ts`

Defines:

- Schema path
- Migration path
- Datasource URL (from `.env`)

### 3. Prisma Client (generated)

- Type-safe database ORM
- Imported inside NestJS services
- Constructed with a PostgreSQL adapter

### 4. Migrations

- Prisma generates SQL migration files
- Stored under `prisma/migrations`
- Applied with `prisma migrate`

# 🔧 **Installation & Initialization**

### Install Prisma, Client and Postgres Adapter

```bash
pnpm add prisma @prisma/client @prisma/adapter-pg dotenv
```

### Initialize Prisma

```bash
pnpm prisma init
```

If Prisma Client is not generated:

```bash
pnpm prisma generate
```

# 🌐 **Database Configuration (.env)**

Create or update:

```
apps/server/.env
```

Add:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/financedb?schema=public"
```

# 🧾 **Prisma Config (prisma.config.ts)**

```ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

# 🧱 **Prisma Schema (`schema.prisma`)**

Example (Finance Tracker Models):

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model User {
  id        String   @id @default(uuid())
  name      String?
  email     String   @unique
  password  String
  currency  String?  @default("USD")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  categories   Category[]
  transactions Transaction[]
  budgets      Budget[]
  goals        Goal[]
}

model Category {
  id        String      @id @default(uuid())
  name      String
  type      CategoryType
  userId    String
  user      User        @relation(fields: [userId], references: [id])
  createdAt DateTime    @default(now())

  transactions Transaction[]
  budgets      Budget[]
}

model Transaction {
  id         String         @id @default(uuid())
  amount     Decimal
  type       CategoryType
  date       DateTime
  note       String?
  categoryId String
  userId     String

  category   Category @relation(fields: [categoryId], references: [id])
  user       User     @relation(fields: [userId], references: [id])
}

model Budget {
  id         String   @id @default(uuid())
  amount     Decimal
  startDate  DateTime
  endDate    DateTime
  userId     String
  categoryId String

  user       User     @relation(fields: [userId], references: [id])
  category   Category @relation(fields: [categoryId], references: [id])
}

model Goal {
  id           String   @id @default(uuid())
  name         String
  targetAmount Decimal
  savedAmount  Decimal  @default(0)
  deadline     DateTime
  userId       String
  user         User     @relation(fields: [userId], references: [id])
}

enum CategoryType {
  income
  expense
}
```

# 🚀 **Prisma Commands (Cheat Sheet)**

| Command                                        | Purpose                                 |
| ---------------------------------------------- | --------------------------------------- |
| `pnpm prisma init`                             | Initialize Prisma                       |
| `pnpm prisma generate`                         | Generate Prisma Client                  |
| `pnpm prisma format`                           | Format schema.prisma                    |
| `pnpm prisma validate`                         | Validate config + schema                |
| `pnpm prisma migrate dev --name init`          | Apply initial schema migration          |
| `pnpm prisma migrate dev`                      | Apply new schema changes                |
| `pnpm prisma migrate reset`                    | Reset DB and reapply migrations         |
| `pnpm prisma studio --config prisma.config.ts` | Launch Prisma Studio                    |
| `pnpm prisma db pull`                          | Pull schema from existing database      |
| `pnpm prisma db push`                          | Push schema to database (no migrations) |

# 🔌 **Using Prisma Client Inside NestJS (Prisma 7)**

## Step 1 — Install PostgreSQL Driver Adapter

```bash
pnpm add @prisma/adapter-pg
```

## Step 2 — Create PrismaService (Adapter-based PrismaClient)

`apps/server/src/prisma/prisma.service.ts`

```ts
import { Injectable } from "@nestjs/common";
import { PrismaClient } from "../../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    const connectionString = process.env.DATABASE_URL!;
    const adapter = new PrismaPg({ connectionString });

    super({ adapter });
  }
}
```

## Step 3 — Create PrismaModule

`apps/server/src/prisma/prisma.module.ts`

```ts
import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

## Step 4 — Import PrismaModule in AppModule

```ts
@Module({
  imports: [PrismaModule],
})
export class AppModule {}
```

## Step 5 — Use Prisma in Any NestJS Service

```ts
constructor(private prisma: PrismaService) {}

findUsers() {
  return this.prisma.user.findMany();
}
```

# 🧪 **Testing Connectivity**

Create:

```ts
const users = await prisma.user.findMany();
console.log(users);
```

Run:

```bash
pnpm ts-node test.ts
```

# 🛠 **Best Practices**

- Run `prisma format` before migrations
- Query only inside services, not controllers
- Use DTOs + ValidationPipe
- Use transactions for multi-step DB operations
- Commit migration files to Git
- Keep schema models small and clean

Example transaction:

```ts
await this.prisma.$transaction([
  this.prisma.budget.update(...),
  this.prisma.transaction.create(...),
]);
```

# 🎉 **Documentation Complete**

Your Prisma setup is now:

✔ Fully aligned with Prisma 7 adapter-based architecture
✔ Configured cleanly for NestJS
✔ Uses Postgres via `@prisma/adapter-pg`
✔ Production-ready
