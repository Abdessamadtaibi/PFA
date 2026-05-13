import {requireMedecin} from "@/lib/auth-guard";
import {success, error, handleApiError} from "@/lib/api-response";
import {NextResponse} from "next/server";
import dwPool from "@/lib/dw-client"

export async function GET(req : Request) {
    try {
        const {session, error : err} = await requireMedecin();
        if (err) return err;
        const {searchParams} = new URL(req.url);
        const test_nom = searchParams.get('test_nom');
        if (!test_nom) {
            return NextResponse.json({ error: 'test_nom requis' }, { status: 400 });
        }
        const [rows] = await dwPool.query(`SELECT * FROM dw.v_evolution_test_mensuelle WHERE test_nom = ?;`, [test_nom]);
        return success(rows)
    }catch (err){
        return handleApiError(err)
    }
}