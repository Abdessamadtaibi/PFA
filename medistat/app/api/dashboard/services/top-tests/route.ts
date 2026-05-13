import {requireMedecin} from "@/lib/auth-guard";
import {success, error, handleApiError} from "@/lib/api-response";
import dwPool from "@/lib/dw-client"

export async function GET(req: Request) {
    try {
        const {session, error} = await requireMedecin();
        if (error) return error;
        const {searchParams} = new URL(req.url);
        let service = searchParams.get('service');
        if (!service) {service = 'CHIRURGIE GÉNÉRALE A'}
        const [rows] = await dwPool.query(
            `SELECT * FROM dw.v_top_tests_par_service 
                WHERE service_nom = ? ORDER BY service_nom, nb_resultats 
                DESC LIMIT 10;`, [service]);
        return success(rows)
    }catch (err){
        return handleApiError(err)
    }
}