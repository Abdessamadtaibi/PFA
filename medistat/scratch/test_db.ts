import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Fetching patients...");
    const patients = await prisma.patient.findMany({
        take: 5,
        orderBy: { createdAt: "desc" }
    });
    console.log("Latest patients:", JSON.stringify(patients, null, 2));
}

main()
    .catch(e => {
        console.error("Error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
