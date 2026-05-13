import {success, error, handleApiError} from "@/lib/api-response";
import dwPool from "@/lib/dw-client"
import {requireMedecin} from "@/lib/auth-guard";

export async function GET(req: Request) {
    try {

        const {session, error:err} = await requireMedecin();
        if (err) return err;
        const { searchParams } = new URL(req.url);
        let test_nom = searchParams.get('test_nom');
        if (!test_nom) {
            test_nom = "CREATININE JAFFE CINÉTIQUE";
        }
        const [rows] = await dwPool.query(`SELECT * FROM dw.v_distribution_demographique WHERE test_nom = ?;`, [test_nom]);
        return success(rows)
    } catch(err){
        console.log("KPI Fetch Error: ",err);
        return handleApiError({success: false, error: err})
    }
}