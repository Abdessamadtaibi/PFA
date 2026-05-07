# Backend Setup — Next.js Fullstack + Auth.js + Google + Prisma + MySQL + Data Warehouse APIs

> Projet PFA — Plateforme IA & BI médicale  
> Backend fullstack avec **Next.js App Router**, **Auth.js**, **Google Provider**, **Prisma ORM**, **MySQL**, et APIs pour médecin, patients, résultats d’analyses et dashboard analytique.

---

## 1. Objectif du backend

Ce backend permet de :

- Authentifier les médecins avec **Google OAuth** via **Auth.js**.
- Stocker les utilisateurs, sessions et comptes OAuth avec **Prisma Adapter**.
- Connecter l’application à une base **MySQL** avec l’utilisateur `root`.
- Permettre à un médecin connecté de :
    - consulter son dashboard analytique ;
    - ajouter ses patients ;
    - ajouter les résultats d’analyses de ses patients ;
    - récupérer des statistiques depuis le **Data Warehouse**.

Le backend utilise les **Route Handlers** de Next.js dans le dossier `app/api`, qui permettent de créer des endpoints `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, etc. avec des fichiers `route.ts`. Auth.js recommande une configuration basée sur `NextAuth()` avec `handlers`, `auth`, `signIn`, `signOut`, et le Prisma Adapter permet de persister les utilisateurs/sessions en base via Prisma. Prisma utilise `DATABASE_URL` pour se connecter à la base de données.

---

## 2. Stack technique

| Besoin | Technologie |
|---|---|
| Framework fullstack | Next.js App Router |
| Authentification | Auth.js / NextAuth |
| Provider OAuth | Google |
| ORM | Prisma |
| Base de données | MySQL |
| Validation API | Zod |
| Sécurité routes | `auth()` côté serveur |
| Dashboard | APIs Next.js + requêtes Prisma / SQL |
| Data Warehouse | Tables DW dans MySQL |

---

## 3. Création du projet Next.js

```bash
npx create-next-app@latest pfa-medical-bi
```

Réponses recommandées :

```txt
TypeScript: Yes
ESLint: Yes
Tailwind CSS: Yes
src/ directory: Yes
App Router: Yes
Turbopack: Yes
Import alias: Yes
Alias: @/*
```

Entrer dans le projet :

```bash
cd pfa-medical-bi
```

---

## 4. Installation des dépendances

```bash
npm install next-auth@beta @auth/prisma-adapter
npm install prisma @prisma/client
npm install zod
npm install mysql2
npm install bcryptjs
npm install date-fns
npm install -D tsx
```

Initialiser Prisma :

```bash
npx prisma init
```

Générer une clé secrète Auth.js :

```bash
npx auth secret
```

---

## 5. Configuration MySQL

### 5.1 Créer la base de données

Connecte-toi à MySQL :

```bash
mysql -u root -p
```

Créer la base :

```sql
CREATE DATABASE pfa_medical_bi
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Vérifier :

```sql
SHOW DATABASES;
```

Quitter :

```sql
EXIT;
```

---

## 6. Fichier `.env`

Créer ou modifier le fichier `.env` :

```env
# ==========================
# DATABASE
# ==========================
DATABASE_URL="mysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/pfa_medical_bi"

# ==========================
# AUTH.JS
# ==========================
AUTH_SECRET="YOUR_AUTH_SECRET"

# Local URL
AUTH_URL="http://localhost:3000"

# ==========================
# GOOGLE OAUTH
# ==========================
AUTH_GOOGLE_ID="YOUR_GOOGLE_CLIENT_ID"
AUTH_GOOGLE_SECRET="YOUR_GOOGLE_CLIENT_SECRET"
```

> Remplace `YOUR_MYSQL_PASSWORD`, `YOUR_AUTH_SECRET`, `YOUR_GOOGLE_CLIENT_ID`, et `YOUR_GOOGLE_CLIENT_SECRET`.

---

## 7. Configuration Google OAuth

Dans Google Cloud Console :

1. Créer un projet.
2. Aller dans **APIs & Services**.
3. Aller dans **OAuth consent screen**.
4. Configurer l’écran de consentement.
5. Aller dans **Credentials**.
6. Créer un **OAuth Client ID**.
7. Type : **Web application**.
8. Ajouter les URLs suivantes :

```txt
Authorized JavaScript origins:
http://localhost:3000

Authorized redirect URIs:
http://localhost:3000/api/auth/callback/google
```

Ensuite copier :

```txt
Client ID     -> AUTH_GOOGLE_ID
Client Secret -> AUTH_GOOGLE_SECRET
```

---

## 8. Structure recommandée du projet

```txt
pfa-medical-bi/
│
├── prisma/
│   └── schema.prisma
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   ├── patients/
│   │   │   │   ├── route.ts
│   │   │   │   └── [patientId]/
│   │   │   │       ├── route.ts
│   │   │   │       └── results/
│   │   │   │           └── route.ts
│   │   │   │
│   │   │   ├── analysis-results/
│   │   │   │   └── route.ts
│   │   │   │
│   │   │   └── dashboard/
│   │   │       ├── overview/
│   │   │       │   └── route.ts
│   │   │       ├── trends/
│   │   │       │   └── route.ts
│   │   │       ├── top-tests/
│   │   │       │   └── route.ts
│   │   │       └── aberrants/
│   │   │           └── route.ts
│   │   │
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   │
│   │   └── login/
│   │       └── page.tsx
│   │
│   ├── auth.ts
│   ├── middleware.ts
│   │
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth-guard.ts
│   │   ├── api-response.ts
│   │   └── warehouse-sync.ts
│   │
│   ├── schemas/
│   │   ├── patient.schema.ts
│   │   └── analysis-result.schema.ts
│   │
│   └── types/
│       └── next-auth.d.ts
│
├── .env
├── package.json
└── backend.md
```

---

## 9. Prisma Schema

Modifier `prisma/schema.prisma` :

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum Role {
  MEDECIN
  ADMIN
}

enum Sex {
  M
  F
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?

  role          Role      @default(MEDECIN)
  specialty     String?
  phone         String?

  accounts      Account[]
  sessions      Session[]

  patients      Patient[]
  analysisResults AnalysisResult[]

  dwPatients    DwDimPatient[]
  dwFacts       DwFactAnalysisResult[]

  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@map("users")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String

  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

/**
 * Application tables
 */

model Patient {
  id                String   @id @default(cuid())

  doctorId          String
  doctor            User     @relation(fields: [doctorId], references: [id], onDelete: Cascade)

  externalPatientId String   // Equivalent numorden: U124355, S080302...
  fullName          String?
  sex               Sex
  age               Int

  phone             String?
  address           String?
  notes             String?

  analysisResults   AnalysisResult[]

  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  @@unique([doctorId, externalPatientId])
  @@index([doctorId])
  @@index([sex])
  @@index([age])
  @@map("patients")
}

model AnalysisResult {
  id             String   @id @default(cuid())

  doctorId       String
  doctor         User     @relation(fields: [doctorId], references: [id], onDelete: Cascade)

  patientId      String
  patient        Patient  @relation(fields: [patientId], references: [id], onDelete: Cascade)

  testName       String
  resultValue    Decimal  @db.Decimal(15, 6)

  service        String?
  pole           String?

  resultDate     DateTime

  isAberrant     Boolean  @default(false)

  year           Int
  month          Int
  quarter        String
  ageGroup       String

  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@index([doctorId])
  @@index([patientId])
  @@index([testName])
  @@index([resultDate])
  @@index([year, month])
  @@index([isAberrant])
  @@map("analysis_results")
}

/**
 * Data Warehouse Star Schema
 */

model DwDimPatient {
  patientKey        Int      @id @default(autoincrement())
  doctorId          String
  doctor            User     @relation(fields: [doctorId], references: [id], onDelete: Cascade)

  externalPatientId String
  sex               Sex
  age               Int
  ageGroup          String

  createdAt         DateTime @default(now())

  facts             DwFactAnalysisResult[]

  @@unique([doctorId, externalPatientId])
  @@index([doctorId])
  @@index([sex])
  @@index([ageGroup])
  @@map("dw_dim_patient")
}

model DwDimTest {
  testKey       Int      @id @default(autoincrement())
  testName      String   @unique
  category      String?
  unit          String?

  facts         DwFactAnalysisResult[]

  @@index([testName])
  @@map("dw_dim_test")
}

model DwDimService {
  serviceKey    Int      @id @default(autoincrement())
  serviceName   String
  pole          String?

  facts         DwFactAnalysisResult[]

  @@unique([serviceName, pole])
  @@index([pole])
  @@map("dw_dim_service")
}

model DwDimDate {
  dateKey       Int      @id
  dateValue     DateTime @unique

  day           Int
  month         Int
  monthName     String
  quarter       String
  year          Int

  facts         DwFactAnalysisResult[]

  @@index([year])
  @@index([year, month])
  @@index([quarter])
  @@map("dw_dim_date")
}

model DwDimAgeGroup {
  ageGroupKey   Int      @id @default(autoincrement())
  label         String   @unique
  minAge        Int
  maxAge        Int

  facts         DwFactAnalysisResult[]

  @@map("dw_dim_age_group")
}

model DwFactAnalysisResult {
  factId        BigInt   @id @default(autoincrement())

  doctorId      String
  doctor        User     @relation(fields: [doctorId], references: [id], onDelete: Cascade)

  patientKey    Int
  patient       DwDimPatient @relation(fields: [patientKey], references: [patientKey])

  testKey       Int
  test          DwDimTest @relation(fields: [testKey], references: [testKey])

  serviceKey    Int
  service       DwDimService @relation(fields: [serviceKey], references: [serviceKey])

  dateKey       Int
  date          DwDimDate @relation(fields: [dateKey], references: [dateKey])

  ageGroupKey   Int
  ageGroup      DwDimAgeGroup @relation(fields: [ageGroupKey], references: [ageGroupKey])

  resultValue   Decimal  @db.Decimal(15, 6)
  isAberrant    Boolean  @default(false)

  createdAt     DateTime @default(now())

  @@index([doctorId])
  @@index([patientKey])
  @@index([testKey])
  @@index([serviceKey])
  @@index([dateKey])
  @@index([ageGroupKey])
  @@index([isAberrant])
  @@index([doctorId, dateKey])
  @@map("dw_fact_analysis_results")
}
```

---

## 10. Prisma Migration

Créer les tables :

```bash
npx prisma migrate dev --name init
```

Générer Prisma Client :

```bash
npx prisma generate
```

Ouvrir Prisma Studio :

```bash
npx prisma studio
```

---

## 11. Prisma Client Singleton

Créer `src/lib/prisma.ts` :

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

---

## 12. Configuration Auth.js

Créer `src/auth.ts` :

```ts
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),

  providers: [
    Google({
      allowDangerousEmailAccountLinking: false,
    }),
  ],

  session: {
    strategy: "database",
  },

  pages: {
    signIn: "/login",
  },

  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.role = user.role;
      }

      return session;
    },
  },
});
```

---

## 13. Auth.js API Route

Créer `src/app/api/auth/[...nextauth]/route.ts` :

```ts
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
```

---

## 14. TypeScript Auth Types

Créer `src/types/next-auth.d.ts` :

```ts
import { Role } from "@prisma/client";
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
  }
}
```

Dans `tsconfig.json`, vérifier que `src/types` est inclus automatiquement. Sinon ajouter :

```json
{
  "compilerOptions": {
    "typeRoots": ["./node_modules/@types", "./src/types"]
  }
}
```

---

## 15. Middleware de protection

Créer `src/middleware.ts` :

```ts
export { auth as middleware } from "@/auth";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/patients/:path*",
    "/api/patients/:path*",
    "/api/analysis-results/:path*",
    "/api/dashboard/:path*",
  ],
};
```

---

## 16. Auth Guard Backend

Créer `src/lib/auth-guard.ts` :

```ts
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function requireMedecin() {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      session: null,
      error: NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  if (session.user.role !== "MEDECIN" && session.user.role !== "ADMIN") {
    return {
      session: null,
      error: NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      ),
    };
  }

  return {
    session,
    error: null,
  };
}
```

---

## 17. API Response Helper

Créer `src/lib/api-response.ts` :

```ts
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function success(data: unknown, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status }
  );
}

export function error(message: string, status = 500, details?: unknown) {
  return NextResponse.json(
    {
      success: false,
      message,
      details,
    },
    { status }
  );
}

export function handleApiError(err: unknown) {
  console.error(err);

  if (err instanceof ZodError) {
    return error("Validation error", 400, err.flatten());
  }

  if (err instanceof Error) {
    return error(err.message, 500);
  }

  return error("Internal server error", 500);
}
```

---

## 18. Validation Schemas

### 18.1 Patient Schema

Créer `src/schemas/patient.schema.ts` :

```ts
import { z } from "zod";

export const createPatientSchema = z.object({
  externalPatientId: z.string().min(2).max(50),
  fullName: z.string().min(2).max(150).optional(),
  sex: z.enum(["M", "F"]),
  age: z.number().int().min(0).max(120),
  phone: z.string().max(30).optional(),
  address: z.string().max(255).optional(),
  notes: z.string().max(1000).optional(),
});

export const updatePatientSchema = createPatientSchema.partial();
```

### 18.2 Analysis Result Schema

Créer `src/schemas/analysis-result.schema.ts` :

```ts
import { z } from "zod";

export const createAnalysisResultSchema = z.object({
  patientId: z.string().min(1),

  testName: z.string().min(1).max(150),
  resultValue: z.number(),

  service: z.string().max(150).optional(),
  pole: z.string().max(150).optional(),

  resultDate: z.string().datetime().or(z.string().date()),

  isAberrant: z.boolean().default(false),
});
```

---

## 19. Helpers Data Warehouse

Créer `src/lib/warehouse-sync.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { Sex } from "@prisma/client";

export function getAgeGroup(age: number) {
  if (age < 18) return "Enfant";
  if (age < 60) return "Adulte";
  return "Senior";
}

export function getQuarter(date: Date) {
  const month = date.getMonth() + 1;
  const quarter = Math.ceil(month / 3);
  return `${date.getFullYear()}-Q${quarter}`;
}

export function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return Number(`${year}${month}${day}`);
}

export function getMonthName(date: Date) {
  return date.toLocaleString("en-US", { month: "long" });
}

export async function ensureAgeGroups() {
  const groups = [
    { label: "Enfant", minAge: 0, maxAge: 17 },
    { label: "Adulte", minAge: 18, maxAge: 59 },
    { label: "Senior", minAge: 60, maxAge: 120 },
  ];

  for (const group of groups) {
    await prisma.dwDimAgeGroup.upsert({
      where: { label: group.label },
      update: group,
      create: group,
    });
  }
}

type SyncWarehouseParams = {
  doctorId: string;
  externalPatientId: string;
  sex: Sex;
  age: number;

  testName: string;
  resultValue: number;
  service?: string | null;
  pole?: string | null;
  resultDate: Date;
  isAberrant: boolean;
};

export async function syncAnalysisToWarehouse(params: SyncWarehouseParams) {
  await ensureAgeGroups();

  const ageGroupLabel = getAgeGroup(params.age);
  const dateKey = getDateKey(params.resultDate);

  const patient = await prisma.dwDimPatient.upsert({
    where: {
      doctorId_externalPatientId: {
        doctorId: params.doctorId,
        externalPatientId: params.externalPatientId,
      },
    },
    update: {
      sex: params.sex,
      age: params.age,
      ageGroup: ageGroupLabel,
    },
    create: {
      doctorId: params.doctorId,
      externalPatientId: params.externalPatientId,
      sex: params.sex,
      age: params.age,
      ageGroup: ageGroupLabel,
    },
  });

  const test = await prisma.dwDimTest.upsert({
    where: {
      testName: params.testName,
    },
    update: {},
    create: {
      testName: params.testName,
    },
  });

  const serviceName = params.service || "NON RENSEIGNÉ";
  const poleName = params.pole || "NON RENSEIGNÉ";

  const service = await prisma.dwDimService.upsert({
    where: {
      serviceName_pole: {
        serviceName,
        pole: poleName,
      },
    },
    update: {},
    create: {
      serviceName,
      pole: poleName,
    },
  });

  const date = await prisma.dwDimDate.upsert({
    where: {
      dateKey,
    },
    update: {},
    create: {
      dateKey,
      dateValue: params.resultDate,
      day: params.resultDate.getDate(),
      month: params.resultDate.getMonth() + 1,
      monthName: getMonthName(params.resultDate),
      quarter: getQuarter(params.resultDate),
      year: params.resultDate.getFullYear(),
    },
  });

  const ageGroup = await prisma.dwDimAgeGroup.findUniqueOrThrow({
    where: {
      label: ageGroupLabel,
    },
  });

  return prisma.dwFactAnalysisResult.create({
    data: {
      doctorId: params.doctorId,
      patientKey: patient.patientKey,
      testKey: test.testKey,
      serviceKey: service.serviceKey,
      dateKey: date.dateKey,
      ageGroupKey: ageGroup.ageGroupKey,
      resultValue: params.resultValue,
      isAberrant: params.isAberrant,
    },
  });
}
```

---

## 20. API Patients

### 20.1 `GET /api/patients`

Créer `src/app/api/patients/route.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, handleApiError } from "@/lib/api-response";
import { createPatientSchema } from "@/schemas/patient.schema";

export async function GET() {
  try {
    const { session, error } = await requireMedecin();
    if (error) return error;

    const patients = await prisma.patient.findMany({
      where: {
        doctorId: session!.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        _count: {
          select: {
            analysisResults: true,
          },
        },
      },
    });

    return success(patients);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const { session, error } = await requireMedecin();
    if (error) return error;

    const body = await req.json();
    const data = createPatientSchema.parse(body);

    const patient = await prisma.patient.create({
      data: {
        doctorId: session!.user.id,
        externalPatientId: data.externalPatientId,
        fullName: data.fullName,
        sex: data.sex,
        age: data.age,
        phone: data.phone,
        address: data.address,
        notes: data.notes,
      },
    });

    return success(patient, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
```

---

### 20.2 `GET /api/patients/[patientId]`

Créer `src/app/api/patients/[patientId]/route.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, error, handleApiError } from "@/lib/api-response";
import { updatePatientSchema } from "@/schemas/patient.schema";

type Params = {
  params: Promise<{
    patientId: string;
  }>;
};

export async function GET(_: Request, { params }: Params) {
  try {
    const { patientId } = await params;

    const { session, error: authError } = await requireMedecin();
    if (authError) return authError;

    const patient = await prisma.patient.findFirst({
      where: {
        id: patientId,
        doctorId: session!.user.id,
      },
      include: {
        analysisResults: {
          orderBy: {
            resultDate: "desc",
          },
        },
      },
    });

    if (!patient) {
      return error("Patient not found", 404);
    }

    return success(patient);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request, { params }: Params) {
  try {
    const { patientId } = await params;

    const { session, error: authError } = await requireMedecin();
    if (authError) return authError;

    const body = await req.json();
    const data = updatePatientSchema.parse(body);

    const patient = await prisma.patient.updateMany({
      where: {
        id: patientId,
        doctorId: session!.user.id,
      },
      data,
    });

    return success(patient);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_: Request, { params }: Params) {
  try {
    const { patientId } = await params;

    const { session, error: authError } = await requireMedecin();
    if (authError) return authError;

    await prisma.patient.deleteMany({
      where: {
        id: patientId,
        doctorId: session!.user.id,
      },
    });

    return success({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
```

---

## 21. API Ajouter Résultat d’Analyse

Créer `src/app/api/patients/[patientId]/results/route.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, error, handleApiError } from "@/lib/api-response";
import { createAnalysisResultSchema } from "@/schemas/analysis-result.schema";
import {
  getAgeGroup,
  getQuarter,
  syncAnalysisToWarehouse,
} from "@/lib/warehouse-sync";

type Params = {
  params: Promise<{
    patientId: string;
  }>;
};

export async function POST(req: Request, { params }: Params) {
  try {
    const { patientId } = await params;

    const { session, error: authError } = await requireMedecin();
    if (authError) return authError;

    const body = await req.json();

    const data = createAnalysisResultSchema.parse({
      ...body,
      patientId,
    });

    const patient = await prisma.patient.findFirst({
      where: {
        id: patientId,
        doctorId: session!.user.id,
      },
    });

    if (!patient) {
      return error("Patient not found", 404);
    }

    const resultDate = new Date(data.resultDate);
    const year = resultDate.getFullYear();
    const month = resultDate.getMonth() + 1;
    const quarter = getQuarter(resultDate);
    const ageGroup = getAgeGroup(patient.age);

    const created = await prisma.$transaction(async (tx) => {
      const analysis = await tx.analysisResult.create({
        data: {
          doctorId: session!.user.id,
          patientId: patient.id,
          testName: data.testName,
          resultValue: data.resultValue,
          service: data.service || "NON RENSEIGNÉ",
          pole: data.pole || "NON RENSEIGNÉ",
          resultDate,
          isAberrant: data.isAberrant,
          year,
          month,
          quarter,
          ageGroup,
        },
      });

      return analysis;
    });

    await syncAnalysisToWarehouse({
      doctorId: session!.user.id,
      externalPatientId: patient.externalPatientId,
      sex: patient.sex,
      age: patient.age,
      testName: data.testName,
      resultValue: data.resultValue,
      service: data.service,
      pole: data.pole,
      resultDate,
      isAberrant: data.isAberrant,
    });

    return success(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
```

---

## 22. API Tous les Résultats

Créer `src/app/api/analysis-results/route.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, handleApiError } from "@/lib/api-response";
import { createAnalysisResultSchema } from "@/schemas/analysis-result.schema";
import {
  getAgeGroup,
  getQuarter,
  syncAnalysisToWarehouse,
} from "@/lib/warehouse-sync";

export async function GET(req: Request) {
  try {
    const { session, error } = await requireMedecin();
    if (error) return error;

    const { searchParams } = new URL(req.url);

    const patientId = searchParams.get("patientId");
    const testName = searchParams.get("testName");
    const isAberrant = searchParams.get("isAberrant");

    const results = await prisma.analysisResult.findMany({
      where: {
        doctorId: session!.user.id,
        ...(patientId ? { patientId } : {}),
        ...(testName ? { testName } : {}),
        ...(isAberrant !== null
          ? { isAberrant: isAberrant === "true" }
          : {}),
      },
      include: {
        patient: true,
      },
      orderBy: {
        resultDate: "desc",
      },
    });

    return success(results);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const { session, error } = await requireMedecin();
    if (error) return error;

    const body = await req.json();
    const data = createAnalysisResultSchema.parse(body);

    const patient = await prisma.patient.findFirst({
      where: {
        id: data.patientId,
        doctorId: session!.user.id,
      },
    });

    if (!patient) {
      return Response.json(
        { success: false, message: "Patient not found" },
        { status: 404 }
      );
    }

    const resultDate = new Date(data.resultDate);
    const year = resultDate.getFullYear();
    const month = resultDate.getMonth() + 1;
    const quarter = getQuarter(resultDate);
    const ageGroup = getAgeGroup(patient.age);

    const created = await prisma.analysisResult.create({
      data: {
        doctorId: session!.user.id,
        patientId: data.patientId,
        testName: data.testName,
        resultValue: data.resultValue,
        service: data.service || "NON RENSEIGNÉ",
        pole: data.pole || "NON RENSEIGNÉ",
        resultDate,
        isAberrant: data.isAberrant,
        year,
        month,
        quarter,
        ageGroup,
      },
    });

    await syncAnalysisToWarehouse({
      doctorId: session!.user.id,
      externalPatientId: patient.externalPatientId,
      sex: patient.sex,
      age: patient.age,
      testName: data.testName,
      resultValue: data.resultValue,
      service: data.service,
      pole: data.pole,
      resultDate,
      isAberrant: data.isAberrant,
    });

    return success(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
```

---

## 23. Dashboard APIs depuis le Data Warehouse

---

### 23.1 Overview Dashboard

Endpoint :

```txt
GET /api/dashboard/overview
```

Créer `src/app/api/dashboard/overview/route.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const { session, error } = await requireMedecin();
    if (error) return error;

    const doctorId = session!.user.id;

    const [
      totalPatients,
      totalResults,
      totalAberrants,
      totalTests,
      totalServices,
    ] = await Promise.all([
      prisma.dwDimPatient.count({
        where: { doctorId },
      }),

      prisma.dwFactAnalysisResult.count({
        where: { doctorId },
      }),

      prisma.dwFactAnalysisResult.count({
        where: {
          doctorId,
          isAberrant: true,
        },
      }),

      prisma.dwDimTest.count(),

      prisma.dwDimService.count(),
    ]);

    const aberrantRate =
      totalResults === 0 ? 0 : Number(((totalAberrants / totalResults) * 100).toFixed(2));

    return success({
      totalPatients,
      totalResults,
      totalAberrants,
      totalTests,
      totalServices,
      aberrantRate,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
```

---

### 23.2 Trends par mois

Endpoint :

```txt
GET /api/dashboard/trends?year=2024
```

Créer `src/app/api/dashboard/trends/route.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, handleApiError } from "@/lib/api-response";

type MonthlyTrend = {
  year: number;
  month: number;
  monthName: string;
  totalResults: bigint;
  totalAberrants: bigint;
};

export async function GET(req: Request) {
  try {
    const { session, error } = await requireMedecin();
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const year = Number(searchParams.get("year") || new Date().getFullYear());

    const rows = await prisma.$queryRaw<MonthlyTrend[]>`
      SELECT
        d.year AS year,
        d.month AS month,
        d.monthName AS monthName,
        COUNT(f.factId) AS totalResults,
        SUM(CASE WHEN f.isAberrant = true THEN 1 ELSE 0 END) AS totalAberrants
      FROM dw_fact_analysis_results f
      JOIN dw_dim_date d ON f.dateKey = d.dateKey
      WHERE f.doctorId = ${session!.user.id}
        AND d.year = ${year}
      GROUP BY d.year, d.month, d.monthName
      ORDER BY d.year, d.month
    `;

    const data = rows.map((row) => ({
      year: row.year,
      month: row.month,
      monthName: row.monthName,
      totalResults: Number(row.totalResults),
      totalAberrants: Number(row.totalAberrants),
    }));

    return success(data);
  } catch (err) {
    return handleApiError(err);
  }
}
```

---

### 23.3 Top Tests

Endpoint :

```txt
GET /api/dashboard/top-tests?limit=10
```

Créer `src/app/api/dashboard/top-tests/route.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, handleApiError } from "@/lib/api-response";

type TopTestRow = {
  testName: string;
  totalResults: bigint;
  totalAberrants: bigint;
};

export async function GET(req: Request) {
  try {
    const { session, error } = await requireMedecin();
    if (error) return error;

    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get("limit") || 10);

    const rows = await prisma.$queryRaw<TopTestRow[]>`
      SELECT
        t.testName AS testName,
        COUNT(f.factId) AS totalResults,
        SUM(CASE WHEN f.isAberrant = true THEN 1 ELSE 0 END) AS totalAberrants
      FROM dw_fact_analysis_results f
      JOIN dw_dim_test t ON f.testKey = t.testKey
      WHERE f.doctorId = ${session!.user.id}
      GROUP BY t.testName
      ORDER BY totalResults DESC
      LIMIT ${limit}
    `;

    const data = rows.map((row) => ({
      testName: row.testName,
      totalResults: Number(row.totalResults),
      totalAberrants: Number(row.totalAberrants),
    }));

    return success(data);
  } catch (err) {
    return handleApiError(err);
  }
}
```

---

### 23.4 Résultats aberrants par pôle

Endpoint :

```txt
GET /api/dashboard/aberrants
```

Créer `src/app/api/dashboard/aberrants/route.ts` :

```ts
import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, handleApiError } from "@/lib/api-response";

type AberrantByPoleRow = {
  pole: string;
  totalResults: bigint;
  totalAberrants: bigint;
};

export async function GET() {
  try {
    const { session, error } = await requireMedecin();
    if (error) return error;

    const rows = await prisma.$queryRaw<AberrantByPoleRow[]>`
      SELECT
        COALESCE(s.pole, 'NON RENSEIGNÉ') AS pole,
        COUNT(f.factId) AS totalResults,
        SUM(CASE WHEN f.isAberrant = true THEN 1 ELSE 0 END) AS totalAberrants
      FROM dw_fact_analysis_results f
      JOIN dw_dim_service s ON f.serviceKey = s.serviceKey
      WHERE f.doctorId = ${session!.user.id}
      GROUP BY s.pole
      ORDER BY totalAberrants DESC
    `;

    const data = rows.map((row) => ({
      pole: row.pole,
      totalResults: Number(row.totalResults),
      totalAberrants: Number(row.totalAberrants),
      aberrantRate:
        Number(row.totalResults) === 0
          ? 0
          : Number(
              ((Number(row.totalAberrants) / Number(row.totalResults)) * 100).toFixed(2)
            ),
    }));

    return success(data);
  } catch (err) {
    return handleApiError(err);
  }
}
```

---

## 24. Login Page

Créer `src/app/login/page.tsx` :

```tsx
import { signIn } from "@/auth";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 p-8 shadow-xl">
        <h1 className="text-2xl font-bold mb-2">Connexion Médecin</h1>
        <p className="text-slate-400 mb-6">
          Connectez-vous avec votre compte Google pour accéder au dashboard.
        </p>

        <form
          action={async () => {
            "use server";
            await signIn("google", {
              redirectTo: "/dashboard",
            });
          }}
        >
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-4 py-3 font-medium hover:bg-blue-700"
          >
            Continuer avec Google
          </button>
        </form>
      </div>
    </main>
  );
}
```

---

## 25. Dashboard Page Exemple

Créer `src/app/dashboard/page.tsx` :

```tsx
import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Médecin</h1>
          <p className="text-slate-400">{session.user.email}</p>
        </div>

        <form
          action={async () => {
            "use server";
            await signOut({
              redirectTo: "/login",
            });
          }}
        >
          <button className="rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700">
            Déconnexion
          </button>
        </form>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <DashboardCard title="Patients" endpoint="/api/dashboard/overview" />
      </section>
    </main>
  );
}

function DashboardCard({
  title,
  endpoint,
}: {
  title: string;
  endpoint: string;
}) {
  return (
    <div className="rounded-xl bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-slate-400 mt-2">Endpoint: {endpoint}</p>
    </div>
  );
}
```

---

## 26. Exemple d’appels API

### 26.1 Ajouter un patient

```bash
curl -X POST http://localhost:3000/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "externalPatientId": "U124355",
    "fullName": "Patient Exemple",
    "sex": "F",
    "age": 55,
    "phone": "0600000000",
    "address": "Oujda",
    "notes": "Patient suivi pour maladie chronique"
  }'
```

### 26.2 Ajouter un résultat d’analyse

```bash
curl -X POST http://localhost:3000/api/analysis-results \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "PATIENT_ID_FROM_DB",
    "testName": "GLUCOSE",
    "resultValue": 421.37,
    "service": "MÉDECINE INTERNE",
    "pole": "MÉDECINE SPÉCIALISÉE",
    "resultDate": "2024-10-06",
    "isAberrant": true
  }'
```

### 26.3 Dashboard Overview

```bash
curl http://localhost:3000/api/dashboard/overview
```

### 26.4 Dashboard Trends

```bash
curl "http://localhost:3000/api/dashboard/trends?year=2024"
```

### 26.5 Top Tests

```bash
curl "http://localhost:3000/api/dashboard/top-tests?limit=10"
```

---

## 27. Seed initial pour les tranches d’âge

Créer `prisma/seed.ts` :

```ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.dwDimAgeGroup.upsert({
    where: { label: "Enfant" },
    update: {},
    create: {
      label: "Enfant",
      minAge: 0,
      maxAge: 17,
    },
  });

  await prisma.dwDimAgeGroup.upsert({
    where: { label: "Adulte" },
    update: {},
    create: {
      label: "Adulte",
      minAge: 18,
      maxAge: 59,
    },
  });

  await prisma.dwDimAgeGroup.upsert({
    where: { label: "Senior" },
    update: {},
    create: {
      label: "Senior",
      minAge: 60,
      maxAge: 120,
    },
  });

  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Modifier `package.json` :

```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

Exécuter :

```bash
npx prisma db seed
```

---

## 28. Scripts utiles

Dans `package.json` :

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:studio": "prisma studio",
    "prisma:seed": "prisma db seed"
  }
}
```

---

## 29. Recommandations sécurité

### Important

Pour le développement local, l’utilisateur MySQL `root` est accepté :

```env
DATABASE_URL="mysql://root:password@localhost:3306/pfa_medical_bi"
```

Mais en production, il faut créer un utilisateur dédié :

```sql
CREATE USER 'pfa_user'@'%' IDENTIFIED BY 'strong_password';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX
ON pfa_medical_bi.*
TO 'pfa_user'@'%';

FLUSH PRIVILEGES;
```

Et utiliser :

```env
DATABASE_URL="mysql://pfa_user:strong_password@localhost:3306/pfa_medical_bi"
```

---

## 30. Résumé des endpoints backend

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/auth/[...nextauth]` | Auth.js handler | Non |
| POST | `/api/auth/[...nextauth]` | Auth.js handler | Non |
| GET | `/api/patients` | Liste des patients du médecin | Oui |
| POST | `/api/patients` | Ajouter un patient | Oui |
| GET | `/api/patients/[patientId]` | Détail patient | Oui |
| PATCH | `/api/patients/[patientId]` | Modifier patient | Oui |
| DELETE | `/api/patients/[patientId]` | Supprimer patient | Oui |
| GET | `/api/analysis-results` | Liste résultats | Oui |
| POST | `/api/analysis-results` | Ajouter résultat | Oui |
| POST | `/api/patients/[patientId]/results` | Ajouter résultat pour patient | Oui |
| GET | `/api/dashboard/overview` | KPIs globaux | Oui |
| GET | `/api/dashboard/trends` | Tendances mensuelles | Oui |
| GET | `/api/dashboard/top-tests` | Tests les plus fréquents | Oui |
| GET | `/api/dashboard/aberrants` | Aberrants par pôle | Oui |

---

## 31. Checklist finale

- [x] Next.js App Router installé.
- [x] Auth.js configuré.
- [x] Google Provider configuré.
- [x] Prisma Adapter configuré.
- [x] MySQL connecté via `DATABASE_URL`.
- [x] Tables Auth.js créées.
- [x] Tables médecins / patients / résultats créées.
- [x] Tables Data Warehouse créées.
- [x] APIs patients créées.
- [x] APIs résultats d’analyses créées.
- [x] APIs dashboard créées.
- [x] Synchronisation application vers Data Warehouse ajoutée.
- [x] Sécurité par médecin connecté ajoutée.

---

## 32. Commandes finales pour lancer

```bash
npm install
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
npm run dev
```

Application :

```txt
http://localhost:3000
```

Login :

```txt
http://localhost:3000/login
```

Dashboard :

```txt
http://localhost:3000/dashboard
```

---

## 33. Notes importantes pour ton PFA

Ce backend est organisé autour de deux parties :

### Partie application

Tables :

```txt
users
patients
analysis_results
```

Elles servent pour l’utilisation quotidienne de la plateforme par le médecin.

### Partie Data Warehouse

Tables :

```txt
dw_dim_patient
dw_dim_test
dw_dim_service
dw_dim_date
dw_dim_age_group
dw_fact_analysis_results
```

Elles servent pour les statistiques BI :

- nombre de patients ;
- nombre total d’analyses ;
- taux de résultats aberrants ;
- tendance par mois ;
- comparaison par service / pôle ;
- distribution par sexe et tranche d’âge ;
- top analyses fréquentes.

---

**Auteur :** Projet PFA — MGSI / ENSAO  
**Backend :** Next.js + Auth.js + Prisma + MySQL  