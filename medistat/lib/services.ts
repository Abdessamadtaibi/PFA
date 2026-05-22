import {FetchApiData} from "./fetchAPI"

export interface Service{
    pole: string;
    service_nom: string;
    annee: number;
    trimestre: string;
    nb_resultats:number;
    nb_patients_distincts: number;
    nb_tests_distincts: number;
    nb_aberrants: number;
    pct_aberrants: number;
    moyenne_generale: number;
}
export interface ServiceTopTests{
    pole: string;
    service_nom: string;
    test_nom: string;
    nb_resultats:number;
    nb_patients: number;
    moyenne_resultat: number;
    nb_aberrants: number;
    pct_aberrants: number;
}

export async function getServices(): Promise<Service[]>{
    try{
        const data = await FetchApiData("api/dashboard/services");
        return (data as unknown as Service[]).map((row) => ({
            ...row,
            nb_resultats: Number(row.nb_resultats),
            nb_patients_distincts: Number(row.nb_patients_distincts),
            nb_tests_distincts: Number(row.nb_tests_distincts),
            nb_aberrants: Number(row.nb_aberrants),
            pct_aberrants: Number(row.pct_aberrants),
            moyenne_generale: Number(row.moyenne_generale),
        }))
    }
    catch(e){
        return [];
    }
}

export  async function getServicesTopTests(): Promise<ServiceTopTests[]>{
    try{
        const data = await FetchApiData("api/dashboard/services/top-tests");
        return (data as unknown as ServiceTopTests[]).map((row) => ({
            ...row,
            nb_resultats: Number(row.nb_resultats),
            nb_patients: Number(row.nb_patients),
            moyenne_resultat: Number(row.moyenne_resultat),
            nb_aberrants: Number(row.nb_aberrants),
            pct_aberrants: Number(row.pct_aberrants),
        }))
    }
    catch(e){
        return []
    }
}