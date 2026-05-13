import {success, error, handleApiError} from "@/lib/api-response";
import dwPool from "@/lib/dw-client"
import {requireMedecin} from "@/lib/auth-guard";

export async function GET() {
    try {

        const {session, error} = await requireMedecin();
        if (error) return error;

        const [rows] = await dwPool.query(`SELECT * FROM dw.v_top_tests ORDER BY nb_resultats DESC LIMIT 20;`);
        return success(rows)
    } catch(err){
        console.log("KPI Fetch Error: ",err);
        return handleApiError({success: false, error: err})
    }
}