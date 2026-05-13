import {prisma} from "@/lib/prisma";
import {requireMedecin} from "@/lib/auth-guard";
import {success, error, handleApiError} from "@/lib/api-response";
import {createPatientSchema} from "@/schemas/patient.schema";

type Params = {
    params: Promise<{
        patientId: string
    }>;
};

export async function GET(_: Request , {params}: Params) {
    try {
        const {patientId} = await params;
        const {session, error : authError} = await requireMedecin();
        if (authError) return authError;
        const patient = await prisma.patient.findFirst(
            {
                where : {
                    id : patientId,
                    doctorId : session!.user.id,
                },
                include : {
                    analysisResults : {
                        orderBy : {resultDate : "desc"},
                    }
                }
            });
        if (!patient) {
            return error("Patient not found", 404);
        }
        return success(patient);

    } catch (err) {
        return handleApiError(err);
    }
}

export async function PATCH(req: Request, {params}: Params){
    try {
        const {patientId} = await params;
        const {session, error : authError} = await requireMedecin();
        if (authError) return authError;
        const body = await req.json();
        const data = createPatientSchema.parse(body)
        const patient = await prisma.patient.updateMany({
            where : {
                id : patientId,
                doctorId : session!.user.id,
            },
            data,
        });
        return success(patient);
    } catch (err) {
        return handleApiError(err);
    }
}

export async function DELETE(_: Request, {params}: Params){
    try {
        const {patientId} = await params;
        const {session, error : authError} = await requireMedecin();
        if (authError) return authError;
        const patient = await prisma.patient.deleteMany({
            where : {
                id : patientId,
                doctorId : session!.user.id,
            },
        });
        return success({ deleted: true });
    } catch (err) {
        return handleApiError(err);
    }
}