# 📘 **Prisma Documentation — Full Guide for Backend (NestJS + PostgreSQL)**

Prisma is a next-generation ORM for Node.js and TypeScript.
This document explains:

- How Prisma works in this project
- Folder structure
- All important commands
- How migrations work
- How Prisma connects to PostgreSQL
- How to use Prisma inside NestJS
- Best practices for schema design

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

1. **schema.prisma**

   - Defines database models
   - Defines enums
   - Defines relations
   - Defines provider type (PostgreSQL)

2. **prisma.config.ts**

   - Defines connection URL (DATABASE_URL)
   - Defines migrations directory
   - Defines schema location

3. **Prisma Client**

   - Auto-generated TypeScript ORM
   - Used inside NestJS service classes

4. **Migrations**

   - Prisma generates SQL migration files
   - Stores history inside `prisma/migrations`
   - Applies schema changes to PostgreSQL

## 🔧 **Installation & Initialization**

### 1. Install Prisma & Client

```bash
pnpm add prisma @prisma/client
```

## 2. Initialize Prisma

```bash
pnpm prisma init
```

If for some reason the client is not generated:

```bash
pnpm prisma generate
```

## 🌐 **Database Configuration**

Prisma uses the `.env` file for database connection.

Create or update:

```bash
apps/server/.env
```

Add:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/financedb?schema=public"
```

Breakdown:

| Part     | Value     |
| -------- | --------- |
| Username | postgres  |
| Password | postgres  |
| Host     | localhost |
| Port     | 5432      |
| Database | financedb |
| Schema   | public    |

## 🧾 **Prisma Config (prisma.config.ts)**

This file is required in Prisma v5.14+ / v6 / v7.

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

## 🧱 **Prisma Schema (`schema.prisma`)**

Example (your finance tracker schema):

```prisma
generator client {
  provider = "prisma-client-js"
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

## 🚀 **Prisma Commands (Cheat Sheet)**

| Command                               | Purpose                                    |
| ------------------------------------- | ------------------------------------------ |
| `pnpm prisma init`                    | Initialize Prisma (prisma folder + schema) |
| `pnpm prisma generate`                | Generate Prisma Client                     |
| `pnpm prisma format`                  | Format schema.prisma                       |
| `pnpm prisma validate`                | Validate schema + config                   |
| `pnpm prisma migrate dev --name init` | Apply migrations in dev                    |
| `pnpm prisma migrate dev`             | Apply changes after updating schema        |
| `pnpm prisma migrate reset`           | Reset DB + reapply migrations              |
| `pnpm prisma studio`                  | GUI editor for your database               |
| `pnpm prisma db pull`                 | Import existing DB schema                  |
| `pnpm prisma db push`                 | Push schema to DB without migrations       |

## 🔌 **Using Prisma Client Inside NestJS**

### Step 1 — Create PrismaService

```ts
import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }
}
```

## Step 2 — Create PrismaModule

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

## Step 3 — Import in AppModule

```ts
@Module({
  imports: [PrismaModule],
})
export class AppModule {}
```

## Step 4 — Use Prisma in Service

```ts
constructor(private prisma: PrismaService) {}

async getUsers() {
  return this.prisma.user.findMany();
}
```

## 🧪 **Testing Connectivity**

Create a quick test file:

```ts
const user = await prisma.user.findMany();
console.log(user);
```

Run:

```bash
pnpm ts-node test.ts
```

## 🛠 **Best Practices**

✔ 1. Always run `prisma format` before migrations
✔ 2. Avoid direct writes in controllers
✔ 3. Wrap Prisma calls inside service methods
✔ 4. Use DTOs for validation
✔ 5. Use transactions for multi-step operations

Example:

```ts
await this.prisma.$transaction([
  this.prisma.account.update(...),
  this.prisma.transaction.create(...),
]);
```

## 🧱 **Database Migrations Workflow**

1. Modify `schema.prisma`
2. Run:

```bash
pnpm prisma migrate dev --name update
```

3. Prisma generates SQL files under:

```bash
prisma/migrations/xxxx_update/
```

4. These files are committed to Git for team collaboration.

## 🖥 **Prisma Studio (GUI)**

Start GUI:

```bash
pnpm prisma studio
```

- View data
- Edit users
- Add categories
- Debug DB problems

## 🎉 **Documentation Complete**

Your Prisma setup is now:

✔ Modern (2024 standard)
✔ Compatible with Prisma v5.15+ / v6 / v7
✔ Organized for a monorepo
✔ Configured properly for NestJS
✔ Fully production-ready
