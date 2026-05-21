import {FetchApiData} from "@/lib/fetchAPI";

export interface KpiCard {
  title: string;
  value: number;
  trend: "up" | "down";
}

export async function getDashboardKPIs(): Promise<KpiCard[]> {

  const data = await FetchApiData('api/dashboard/kpis')
  const row = data[0] ?? {};
  return [
    {
      title: "Patients",
      value: Number(row.total_patients ?? row.patients ?? row.nb_patients ?? 0),
      trend: "up",
    },
    {
      title: "Tests réalisés",
      value: Number(row.total_tests ?? row.tests_realises ?? row.nb_tests ?? 0),
      trend: "up",
    },
    {
      title: "Aberrants",
      value: Number(row.total_aberrants ?? row.aberrants ?? row.nb_aberrants ?? 0),
      trend: "up",
    },
    {
      title: "Types de tests",
      value: Number(row.nb_tests_distincts ?? row.types_de_tests ?? row.nb_types ?? 0),
      trend: "up",
    },
  ];
}
