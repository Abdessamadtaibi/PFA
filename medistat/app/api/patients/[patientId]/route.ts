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
        console.log(`[PATCH /api/patients/${patientId}] Payload received:`, JSON.stringify(body));

        // Parse and validate using the patient schema
        const data = createPatientSchema.parse(body);

        // Check if the patient exists and belongs to this doctor
        const existingPatient = await prisma.patient.findFirst({
            where: {
                id: patientId,
                doctorId: session!.user.id,
            }
        });

        if (!existingPatient) {
            console.warn(`[PATCH /api/patients/${patientId}] Patient not found or does not belong to doctor ${session!.user.id}`);
            return error("Patient non trouvé ou accès refusé", 404);
        }

        // Perform the update
        const patient = await prisma.patient.update({
            where: {
                id: patientId,
            },
            data,
        });

        console.log(`[PATCH /api/patients/${patientId}] Successfully updated patient:`, patient.id);
        return success(patient);
    } catch (err: any) {
        console.error(`[PATCH /api/patients] Error updating patient:`, err);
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