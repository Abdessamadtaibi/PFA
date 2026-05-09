import { prisma } from "@/lib/prisma";
import { requireMedecin } from "@/lib/auth-guard";
import { success, handleApiError } from "@/lib/api-response";
import { createPatientSchema } from "@/schemas/patient.schema";


export async function GET() {
    try {
        const { session , error } = await requireMedecin();
        if (error) return error;

        const patients = await prisma.patient.findMany({
            where : {
                doctorId : session!.user.id,
            },
            orderBy: {
                createdAt: "desc",
            },
            include: {
                _count : {
                    select : {analysisResults: true,}
                }
            },
        });
        return success(patients)

    } catch (err) {
        return handleApiError(err);
    }
}

export async function POST(req: Request) {
    try {
        const {session, error} = await requireMedecin();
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
            }
        });
        return success(patient, 201);
    } catch (err) {
        return handleApiError(err);
    }
}
