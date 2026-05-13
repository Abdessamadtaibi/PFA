import {requireMedecin} from "@/lib/auth-guard";
import {success, error, handleApiError} from "@/lib/api-response";
import dwPool from "@/lib/dw-client"

export async function GET(req : Request) {
    try {
        const {session, error: err} = await requireMedecin();
        if (err) return err;
        const {searchParams} = new URL(req.url)
        const test_nom = searchParams.get('test_nom');
        let query = `SELECT * FROM dw.v_stats_par_test`;
        if (test_nom) {
            query += ` WHERE test_nom = ?`
        }
        query +=` LIMIT 3;`
        const [rows] = await dwPool.query(query, [test_nom]);
        return success(rows)
    }catch (err){
        return handleApiError(err)
    }
}