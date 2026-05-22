"use client"

import React, { useState } from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import type { TestEvolution } from "@/lib/tests"
import { Button } from "@/components/ui/button"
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
import { IconTimeline } from "@tabler/icons-react"

const chartConfig = {
    nb_resultats: {
        label: "Volume d'analyses",
        color: "var(--primary-700)",
    },
    moyenne_resultat: {
        label: "Moyenne des résultats",
        color: "var(--primary-500)",
    },
    nb_aberrants: {
        label: "Cas aberrants",
        color: "var(--primary-400)",
    },
} satisfies ChartConfig

interface ChartAreaTestEvolutionProps {
    evolutionData: TestEvolution[]
    testName: string
}

export function ChartAreaTestEvolution({ evolutionData = [], testName }: ChartAreaTestEvolutionProps) {
    const [activeMetric, setActiveMetric] = useState<"nb_resultats" | "moyenne_resultat" | "nb_aberrants">("nb_resultats")

    if (!evolutionData || evolutionData.length === 0) {
        return (
            <Card className="border border-border flex flex-col justify-center items-center py-20 text-muted-foreground text-sm min-h-[400px]">
                <IconTimeline className="w-8 h-8 mb-2 text-muted-foreground/60" />
                Aucune donnée d'évolution disponible pour ce test.
            </Card>
        )
    }

    // Sort chronologically by year and month
    const sortedData = [...evolutionData].sort((a, b) => {
        if (a.annee !== b.annee) return a.annee - b.annee
        return a.mois - b.mois
    })

    const metricLabels = {
        nb_resultats: "Volume d'analyses",
        moyenne_resultat: "Valeur moyenne",
        nb_aberrants: "Nombre de cas aberrants",
    }

    return (
        <Card className="border border-border">
            <CardHeader className="flex flex-col gap-4 pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1">
                        <CardTitle className="text-lg font-bold flex items-center gap-2">
                            <IconTimeline className="w-5 h-5 text-primary-700" />
                            Évolution Temporelle Mensuelle
                        </CardTitle>
                        <CardDescription className="truncate">
                            Historique d'activité pour le test : <span className="font-semibold text-foreground">{testName}</span>
                        </CardDescription>
                    </div>

                    {/* Metric Selector Tabs */}
                    <div className="flex items-center gap-1 bg-muted p-1 rounded-lg self-start sm:self-auto text-xs">
                        {(["nb_resultats", "moyenne_resultat", "nb_aberrants"] as const).map((m) => (
                            <Button
                                key={m}
                                size="sm"
                                variant={activeMetric === m ? "default" : "ghost"}
                                onClick={() => setActiveMetric(m)}
                                className={`text-[11px] font-semibold px-3 h-8 cursor-pointer transition-all duration-200 ${
                                    activeMetric === m
                                        ? "bg-background text-foreground shadow-xs hover:bg-background"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                {m === "nb_resultats" ? "Volume" : m === "moyenne_resultat" ? "Moyenne" : "Aberrants"}
                            </Button>
                        ))}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-2">
                <ChartContainer config={chartConfig} className="aspect-auto h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sortedData} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                            <defs>
                                <linearGradient id="evolutionGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop 
                                        offset="5%" 
                                        stopColor={`var(--color-${activeMetric})`} 
                                        stopOpacity={0.4} 
                                    />
                                    <stop 
                                        offset="95%" 
                                        stopColor={`var(--color-${activeMetric})`} 
                                        stopOpacity={0.01} 
                                    />
                                </linearGradient>
                            </defs>
                            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted/40" />
                            <XAxis
                                dataKey="mois_libelle"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                                className="text-xs text-muted-foreground font-medium"
                                tickFormatter={(value, idx) => {
                                    const item = sortedData[idx]
                                    return item ? `${value.substring(0, 3)}. ${item.annee}` : value
                                }}
                            />
                            <YAxis 
                                hide 
                                domain={['auto', 'auto']}
                            />
                            <ChartTooltip
                                cursor={false}
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null
                                    const row = payload[0].payload as TestEvolution
                                    const formattedVal = activeMetric === "moyenne_resultat"
                                        ? Number(row.moyenne_resultat).toFixed(3)
                                        : row[activeMetric].toLocaleString()

                                    return (
                                        <div className="rounded-xl border bg-background/95 backdrop-blur-md p-4 shadow-xl border-border min-w-[220px]">
                                            <div className="mb-2 pb-1.5 border-b border-border">
                                                <h4 className="text-xs font-bold text-foreground capitalize">
                                                    {row.mois_libelle} {row.annee}
                                                </h4>
                                                <p className="text-[10px] text-muted-foreground">
                                                    Trimestre {row.trimestre?.replace(/[^\d]/g, "") || "N/A"}
                                                </p>
                                            </div>
                                            <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                                                <div className="flex items-center justify-between gap-6">
                                                    <span className="font-semibold text-primary-700">{metricLabels[activeMetric]} :</span>
                                                    <span className="font-bold text-foreground tabular-nums">
                                                        {formattedVal}
                                                    </span>
                                                </div>
                                                <div className="flex flex-col gap-1 pt-1.5 border-t border-border/50 text-[10px]">
                                                    <div className="flex justify-between">
                                                        <span>Volume d'analyses :</span>
                                                        <span className="font-medium text-foreground tabular-nums">{row.nb_resultats.toLocaleString()}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Valeur Moyenne :</span>
                                                        <span className="font-medium text-foreground tabular-nums">{Number(row.moyenne_resultat).toFixed(2)}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Cas Aberrants :</span>
                                                        <span className="font-medium text-destructive tabular-nums">{row.nb_aberrants.toLocaleString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey={activeMetric}
                                stroke={`var(--color-${activeMetric})`}
                                strokeWidth={2.5}
                                fill="url(#evolutionGradient)"
                                activeDot={{ r: 6, stroke: "var(--background)", strokeWidth: 2 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
