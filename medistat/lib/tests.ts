import {FetchApiData} from "./fetchAPI"
import {unknown} from "zod";

export interface TestStat{
    test_nom: string;
    nb_resultats: number;
    nb_patients: number;
    valeur_min: number;
    valeur_max: number;
    moyenne: number;
    ecart_type: number;
    amplitude: number;
    nb_aberrants: number;
    pct_aberrants: number;
}
export interface TestEvolution{
    test_nom: string;
    annee:number;
    mois: number;
    mois_libelle: string;
    trimestre: string;
    nb_resultats: number;
    nb_patients: number;
    moyenne_resultat: number;
    min_resultat: number;
    max_resultat: number;
    ecart_type: number;
    nb_aberrants: number;
}

export async function getTestStat(testName:string): Promise<TestStat[]>{
    try{
        const data = await FetchApiData(`api/dashboard/tests/stats?test_nom=${encodeURIComponent(testName)}`);
        return (data as unknown as TestStat[]).map((row) => ({
            ...row,
            nb_resultats: Number(row.nb_resultats),
            nb_patients: Number(row.nb_patients),
            valeur_min: Number(row.valeur_min),
            valeur_max: Number(row.valeur_max),
            moyenne: Number(row.moyenne),
            ecart_type: Number(row.ecart_type),
            amplitude: Number(row.amplitude),
        }))
    }
    catch(e){
        return [];
    }
}

export  async function getTestEvolution(testName:string): Promise<TestEvolution[]>{
    try{
        const data = await FetchApiData(`api/dashboard/tests/evolution?test_nom=${encodeURIComponent(testName)}`);
        return (data as unknown as TestEvolution[]).map((row) => ({
            ...row,
            nb_resultats: Number(row.nb_resultats),
            nb_patients: Number(row.nb_patients),
            moyenne_resultat: Number(row.moyenne_resultat),
            min_resultat: Number(row.min_resultat),
            max_resultat: Number(row.max_resultat),
            ecart_type: Number(row.ecart_type),
        }))
    }
    catch(e){
        return []
    }
}