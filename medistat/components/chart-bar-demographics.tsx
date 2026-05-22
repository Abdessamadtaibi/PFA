"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartContainer,
    ChartTooltip,
    type ChartConfig,
} from "@/components/ui/chart"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import type { Demographics } from "@/lib/activity"

const chartConfig = {
    F_resultats: {
        label: "Femme",
        color: "var(--primary-700)",
    },
    M_resultats: {
        label: "Homme",
        color: "var(--primary-400)",
    },
} satisfies ChartConfig

function groupByAge(data: Demographics[]) {
    const grouped: Record<string, Demographics & { F_resultats: number; M_resultats: number; F_moyenne: number; M_moyenne: number }> = {}
    for (const row of data) {
        const key = row.tranche_age
        if (!grouped[key]) {
            grouped[key] = { ...row, F_resultats: 0, M_resultats: 0, F_moyenne: 0, M_moyenne: 0 }
        }
        if (row.sexe === "F") {
            grouped[key].F_resultats = row.nb_resultats
            grouped[key].F_moyenne = row.moyenne_resultat
        } else {
            grouped[key].M_resultats = row.nb_resultats
            grouped[key].M_moyenne = row.moyenne_resultat
        }
    }
    return Object.values(grouped)
}

export function ChartBarDemographics({ testNames }: { testNames: string[] }) {
    const [selectedTest, setSelectedTest] = React.useState(testNames[0] ?? "")
    const [data, setData] = React.useState<Demographics[]>([])

    React.useEffect(() => {
        if (!selectedTest) return
        fetch(`/api/dashboard/activity/demographics?test_nom=${encodeURIComponent(selectedTest)}`)
            .then((r) => r.json())
            .then((json) => {
                setData((json.data ?? []) as Demographics[])
            })
            .catch(console.error)
    }, [selectedTest])

    const chartData = groupByAge(data)

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <CardTitle>Distribution démographique</CardTitle>
                        <CardDescription>Résultats par sexe et tranche d'âge</CardDescription>
                    </div>
                    <Select value={selectedTest} onValueChange={setSelectedTest}>
                        <SelectTrigger className="w-56" size="sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {testNames.map((name) => (
                                <SelectItem key={name} value={name} className="rounded-lg">
                                    {name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="aspect-auto h-[450px] w-full">
                    <BarChart accessibilityLayer data={chartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="tranche_age"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null
                                const row = payload[0].payload as ReturnType<typeof groupByAge>[number]
                                return (
                                    <div className="rounded-lg border bg-background p-3 shadow-xs">
                                        <p className="mb-2 text-sm font-medium">{row.tranche_age}</p>
                                        <div className="flex flex-col gap-1.5 text-sm">
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Femmes</span>
                                                <span className="font-medium tabular-nums">{row.F_resultats.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Hommes</span>
                                                <span className="font-medium tabular-nums">{row.M_resultats.toLocaleString()}</span>
                                            </div>
                                            <div className="border-t pt-1.5 text-xs text-muted-foreground">
                                                Test: {row.test_nom}
                                            </div>
                                        </div>
                                    </div>
                                )
                            }}
                        />
                        <Bar dataKey="F_resultats" fill="var(--color-F_resultats)" radius={4} />
                        <Bar dataKey="M_resultats" fill="var(--color-M_resultats)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
