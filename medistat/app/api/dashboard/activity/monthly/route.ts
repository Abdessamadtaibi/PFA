import dwPool from "@/lib/dw-client";
import {success, error, handleApiError} from "@/lib/api-response";
import {requireMedecin} from "@/lib/auth-guard";

export async function GET() {
    try {
        const {session, error} = await requireMedecin();
        if (error) return error;
        const [rows] = await dwPool.query(`SELECT * FROM dw.v_activite_mensuelle;`);
        return success(rows)
    } catch(err){
        return handleApiError(err)
    }
}