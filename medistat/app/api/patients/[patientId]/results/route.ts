import {prisma} from "@/lib/prisma";
import {requireMedecin} from "@/lib/auth-guard";
import {success, error, handleApiError} from "@/lib/api-response";
import {createAnalysisResultSchema} from "@/schemas/analysis-result.schema";

type Params = {
    params: Promise<{
        patientId: string
    }>;
}

export async function POST(req : Request, {params}: Params) {
    try {
        const {patientId} = await params;
        const {session, error : authError} = await requireMedecin();
        if (authError) return authError;
        const body = await req.json();
        const data = createAnalysisResultSchema.parse({...body,patientId});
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

        const analyse = await prisma.analysisResult.create({
            data: {
                doctorId: session!.user.id,
                patientId: patient.id,
                testName: data.testName,
                resultValue: data.resultValue,
                service: data.service || "NON RENSEIGNÉ",
                pole: data.pole || "NON RENSEIGNÉ",
                resultDate,
                isAberrant: data.isAberrant || false,
                year,
                month,
                quarter : Math.ceil(month / 3).toString(),
                ageGroup : "NaN",
            },
        });

        return success(analyse, 201);
    } catch (err) {
        return handleApiError(err);
    }
}