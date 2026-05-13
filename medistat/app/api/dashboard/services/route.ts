import {requireMedecin} from "@/lib/auth-guard";
import {success, error, handleApiError} from "@/lib/api-response";
import dwPool from "@/lib/dw-client"

export async function GET() {
    try {
        const {session, error} = await requireMedecin();
        if (error) return error;
        const [rows] = await dwPool.query(`SELECT * FROM dw.v_activite_par_service;`);
        return success(rows)
    }catch (err){
        return handleApiError(err)
    }
}