import { FetchApiData } from "@/lib/fetchAPI";

export interface MonthlyActivity {
  annee: number;
  mois: number;
  mois_libelle: string;
  trimestre: string;
  nb_resultats: number;
  nb_patients_distincts: number;
  nb_aberrants: number;
  pct_aberrants: number;
}
export interface TopTests {
    test_nom: string;
    nb_resultats: number;
    "nb_patients": number,
    nb_services: number;
    moyenne_resultat: number;
    nb_aberrants: number;
    pct_aberrants: number;
}


export async function getMonthlyActivity(): Promise<MonthlyActivity[]> {
  const data = await FetchApiData("api/dashboard/activity/monthly");
  return (data as unknown as MonthlyActivity[]).map((row) => ({
    ...row,
    nb_resultats: Number(row.nb_resultats),
    nb_patients_distincts: Number(row.nb_patients_distincts),
    nb_aberrants: Number(row.nb_aberrants),
    pct_aberrants: Number(row.pct_aberrants),
  }));
}

export async function getTopTests(): Promise<TopTests[]> {
    const data = await FetchApiData("api/dashboard/activity/top-tests");
    return (data as unknown as TopTests[]).map((row) => ({
        ...row,
        moyenne_resultat: Number(row.moyenne_resultat),
        nb_aberrants: Number(row.nb_aberrants),
        pct_aberrants: Number(row.pct_aberrants),
    }))
}

export interface Demographics {
    sexe: string;
    tranche_age: string;
    test_nom: string;
    nb_resultats: number;
    moyenne_resultat: number;
    min_resultat: number;
    max_resultat: number;
}

export interface AberrantTrend {
    annee: number;
    mois: number;
    mois_libelle: string;
    pole: string;
    nb_tests: number;
    nb_aberrants: number;
    pct_aberrants: number;
}

export async function getAberrantTrend(): Promise<AberrantTrend[]> {
    const data = await FetchApiData("api/dashboard/activity/aberrants");
    return (data as unknown as AberrantTrend[]).map((row) => ({
        ...row,
        nb_tests: Number(row.nb_tests),
        nb_aberrants: Number(row.nb_aberrants),
        pct_aberrants: Number(row.pct_aberrants),
    }))
}

export async function getDemographics(testName: string): Promise<Demographics[]> {
    const data = await FetchApiData(`api/dashboard/activity/demographics?test_nom=${encodeURIComponent(testName)}`);
    return (data as unknown as Demographics[]).map((row) => ({
        ...row,
        nb_resultats: Number(row.nb_resultats),
        moyenne_resultat: Number(row.moyenne_resultat),
        min_resultat: Number(row.min_resultat),
        max_resultat: Number(row.max_resultat),
    }))
}
