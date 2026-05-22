"use client"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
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
import type { TopTests } from "@/lib/activity"

const chartConfig = {
    nb_resultats: {
        label: "Résultats",
        color: "var(--primary-700)",
    },
    nb_aberrants: {
        label: "Aberrants",
        color: "var(--primary-400)",
    },
} satisfies ChartConfig

export function ChartBarLabelCustom({ data }: { data: TopTests[] }) {
    const sorted = [...data].sort((a, b) => b.nb_resultats - a.nb_resultats)

    return (
        <Card>
            <CardHeader>
                <CardTitle>Top Tests</CardTitle>
                <CardDescription>Les tests les plus fréquents</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="aspect-auto h-[450px] w-full">
                    <BarChart
                        accessibilityLayer
                        data={sorted}
                        layout="vertical"
                        margin={{ right: 16 }}
                    >
                        <CartesianGrid horizontal={false} />
                        <YAxis
                            dataKey="test_nom"
                            type="category"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            width={180}
                            tickFormatter={(value: string) =>
                                value.length > 20 ? value.slice(0, 20) + "..." : value
                            }
                        />
                        <XAxis dataKey="nb_resultats" type="number" hide />
                        <ChartTooltip
                            cursor={false}
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null
                                const row = payload[0].payload as TopTests
                                return (
                                    <div className="rounded-lg border bg-background p-3 shadow-xs">
                                        <p className="mb-2 text-sm font-medium">{row.test_nom}</p>
                                        <div className="flex flex-col gap-1 text-sm">
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Résultats</span>
                                                <span className="font-medium tabular-nums">{row.nb_resultats.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Patients</span>
                                                <span className="font-medium tabular-nums">{row.nb_patients.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Moyenne</span>
                                                <span className="font-medium tabular-nums">{Number(row.moyenne_resultat).toFixed(2)}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Aberrants</span>
                                                <span className="font-medium tabular-nums">{Number(row.nb_aberrants).toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">% Aberrants</span>
                                                <span className="font-medium tabular-nums">{Number(row.pct_aberrants).toFixed(2)}%</span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            }}
                        />
                        <Bar dataKey="nb_resultats" fill="var(--color-nb_resultats)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
