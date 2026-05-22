import {prisma} from "@/lib/prisma";
import {requireMedecin} from "@/lib/auth-guard";
import {success, error, handleApiError} from "@/lib/api-response";
import {createAnalysisResultSchema} from "@/schemas/analysis-result.schema";
import {getAgeGroup} from "../route";

type Params = {
    params: Promise<{
        patientId: string;
        resultId: string;
    }>;
};

const updateAnalysisResultSchema = createAnalysisResultSchema.partial();

export async function PATCH(req: Request, {params}: Params) {
    try {
        const {patientId, resultId} = await params;
        const {session, error: authError} = await requireMedecin();
        if (authError) return authError;

        const body = await req.json();
        const data = updateAnalysisResultSchema.parse(body);

        // Verify patient and owner
        const patient = await prisma.patient.findFirst({
            where: {
                id: patientId,
                doctorId: session!.user.id,
            },
        });

        if (!patient) {
            return error("Patient non trouvé ou accès refusé", 404);
        }

        // Verify test exists and belongs to patient
        const existingResult = await prisma.analysisResult.findFirst({
            where: {
                id: resultId,
                patientId: patient.id,
                doctorId: session!.user.id,
            },
        });

        if (!existingResult) {
            return error("Résultat d'analyse non trouvé", 404);
        }

        const updateData: any = {
            testName: data.testName,
            resultValue: data.resultValue,
            service: data.service,
            pole: data.pole,
            isAberrant: data.isAberrant,
        };

        if (data.resultDate) {
            const resultDate = new Date(data.resultDate);
            updateData.resultDate = resultDate;
            updateData.year = resultDate.getFullYear();
            const month = resultDate.getMonth() + 1;
            updateData.month = month;
            updateData.quarter = Math.ceil(month / 3).toString();
        }

        const updated = await prisma.analysisResult.update({
            where: {
                id: resultId,
            },
            data: updateData,
        });

        return success(updated);
    } catch (err) {
        return handleApiError(err);
    }
}

export async function DELETE(req: Request, {params}: Params) {
    try {
        const {patientId, resultId} = await params;
        const {session, error: authError} = await requireMedecin();
        if (authError) return authError;

        // Verify patient and owner
        const patient = await prisma.patient.findFirst({
            where: {
                id: patientId,
                doctorId: session!.user.id,
            },
        });

        if (!patient) {
            return error("Patient non trouvé ou accès refusé", 404);
        }

        // Verify test exists and belongs to patient
        const existingResult = await prisma.analysisResult.findFirst({
            where: {
                id: resultId,
                patientId: patient.id,
                doctorId: session!.user.id,
            },
        });

        if (!existingResult) {
            return error("Résultat d'analyse non trouvé", 404);
        }

        await prisma.analysisResult.delete({
            where: {
                id: resultId,
            },
        });

        return success({deleted: true});
    } catch (err) {
        return handleApiError(err);
    }
}
