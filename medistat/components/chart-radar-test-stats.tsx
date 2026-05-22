"use client"

import React from "react"
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, PolarRadiusAxis } from "recharts"
import type { TestStat } from "@/lib/tests"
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
import { IconDeviceAnalytics } from "@tabler/icons-react"

const chartConfig = {
    value: {
        label: "Valeur",
        color: "var(--primary-700)",
    },
} satisfies ChartConfig

interface ChartRadarTestStatsProps {
    stats: TestStat | null
    testName: string
}

export function ChartRadarTestStats({ stats, testName }: ChartRadarTestStatsProps) {
    if (!stats) {
        return (
            <Card className="border border-border flex flex-col justify-center items-center py-20 text-muted-foreground text-sm min-h-[340px]">
                <IconDeviceAnalytics className="w-8 h-8 mb-2 text-muted-foreground/60" />
                Aucune donnée statistique disponible pour ce test.
            </Card>
        )
    }

    // Use a logarithmic plotting scale (val + 1) so positive fractions aren't negative (which clips them)
    // and exact zeros are correctly plotted as zero, while preventing huge outliers from squashing the shape.
    const getLogValue = (val: number) => {
        if (val <= 0) return 0
        return Math.log10(val + 1)
    }

    const data = [
        { subject: "Moyenne", value: getLogValue(stats.moyenne), rawValue: stats.moyenne },
        { subject: "Écart-type", value: getLogValue(stats.ecart_type), rawValue: stats.ecart_type },
        { subject: "Min", value: getLogValue(stats.valeur_min), rawValue: stats.valeur_min },
        { subject: "Max", value: getLogValue(stats.valeur_max), rawValue: stats.valeur_max },
        { subject: "Amplitude", value: getLogValue(stats.amplitude), rawValue: stats.amplitude },
    ]

    return (
        <Card className="border border-border h-full">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <IconDeviceAnalytics className="w-5 h-5 text-primary-700" />
                    Profil Statistique Clinique
                </CardTitle>
                <CardDescription className="truncate">
                    Analyse globale pour le test : <span className="font-semibold text-foreground">{testName}</span>
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center">
                <ChartContainer config={chartConfig} className="mx-auto aspect-square w-full max-w-[450px] min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={data} margin={{ top: 15, right: 55, bottom: 15, left: 55 }}>
                            <PolarGrid className="stroke-muted/40" />
                            <PolarAngleAxis
                                dataKey="subject"
                                tick={{ fill: "var(--muted-foreground)", fontSize: 10, fontWeight: 550 }}
                            />
                            <PolarRadiusAxis 
                                domain={[0, 'auto']} 
                                tick={false}
                                axisLine={false}
                                tickLine={false}
                            />
                            <ChartTooltip
                                cursor={false}
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null
                                    const entry = payload[0]
                                    return (
                                        <div className="rounded-xl border bg-background/95 backdrop-blur-md p-3 shadow-xl border-border text-xs min-w-[150px]">
                                            <p className="font-bold text-foreground border-b border-border pb-1 mb-1.5 uppercase tracking-wider text-[10px] text-primary-700">
                                                {entry.payload.subject}
                                            </p>
                                            <div className="flex items-center justify-between gap-4">
                                                <span className="text-muted-foreground">Valeur :</span>
                                                <span className="font-bold text-foreground tabular-nums">
                                                    {Number(entry.payload.rawValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                                                </span>
                                            </div>
                                        </div>
                                    )
                                }}
                            />
                            <Radar
                                name="Statistiques"
                                dataKey="value"
                                stroke="var(--primary-700)"
                                fill="var(--primary-700)"
                                fillOpacity={0.2}
                                dot={{ r: 4.5, fill: "var(--primary-700)", stroke: "var(--background)", strokeWidth: 1.5 }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
