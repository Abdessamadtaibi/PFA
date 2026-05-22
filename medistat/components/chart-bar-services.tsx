"use client"

import React, { useState } from "react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from "recharts"
import type { Service } from "@/lib/services"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/components/ui/chart"

export const description = "Un diagramme en barres affichant les données par service et par trimestre"

const chartConfig = {
    nb_resultats: {
        label: "Volume d'analyses",
        color: "var(--primary-700)",
    },
} satisfies ChartConfig

export function ChartBarServices({ data = [] }: { data: Service[] }) {
    const [selectedQuarter, setSelectedQuarter] = useState<"T1" | "T2" | "T3" | "T4">("T1")

    // Filtrer les données pour n'afficher que le trimestre sélectionné (extrait "1" de "2024-Q1" pour le faire correspondre à selectedQuarter "T1")
    const filteredData = data.filter((item) => {
        if (!item.trimestre) return false
        const qMatch = item.trimestre.match(/[QT]([1-4])/i) || item.trimestre.match(/([1-4])/)
        const itemQ = qMatch ? qMatch[1] : ""
        const selectedQ = selectedQuarter.slice(1)
        return itemQ === selectedQ
    })

    // Calculer les statistiques globales du trimestre
    const totalVolume = filteredData.reduce((sum, item) => sum + item.nb_resultats, 0)
    const totalAberrants = filteredData.reduce((sum, item) => sum + item.nb_aberrants, 0)
    const aberrantRate = totalVolume > 0 ? ((totalAberrants / totalVolume) * 100).toFixed(1) : "0"

    return (
        <Card className="border border-border">
            <CardHeader className="flex flex-col gap-4 pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1">
                        <CardTitle className="text-xl font-bold">Activité des Services</CardTitle>
                        <CardDescription>Volume d'analyses réalisées par service hospitalier</CardDescription>
                    </div>
                    
                    {/* Sélecteur de trimestre interactif (Style segmenté premium) */}
                    <div className="flex items-center gap-1 bg-muted p-1 rounded-lg self-start sm:self-auto">
                        {(["T1", "T2", "T3", "T4"] as const).map((q) => (
                            <Button
                                key={q}
                                size="sm"
                                variant={selectedQuarter === q ? "default" : "ghost"}
                                onClick={() => setSelectedQuarter(q)}
                                className={`text-xs font-semibold px-3 h-8 cursor-pointer transition-all duration-200 ${
                                    selectedQuarter === q 
                                        ? "bg-background text-foreground shadow-xs hover:bg-background" 
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                Trimestre {q.slice(1)}
                            </Button>
                        ))}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-2">
                {filteredData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground text-sm">
                        Aucune donnée d'analyse disponible pour le trimestre {selectedQuarter.slice(1)}
                    </div>
                ) : (
                    <ChartContainer config={chartConfig} className="aspect-auto h-[400px] w-full">
                        <BarChart
                            accessibilityLayer
                            data={filteredData}
                            margin={{
                                top: 24,
                                right: 12,
                                left: 12,
                                bottom: 12,
                            }}
                        >
                            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted/40" />
                            <XAxis
                                dataKey="service_nom"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                                className="text-xs text-muted-foreground font-medium"
                                tickFormatter={(value) => value && value.length > 15 ? value.substring(0, 15) + "..." : value}
                            />
                             <ChartTooltip
                                 cursor={{ fill: "rgba(0, 0, 0, 0.04)" }}
                                 content={({ active, payload }) => {
                                     if (!active || !payload?.length) return null;
                                     const row = payload[0].payload as Service;
                                     return (
                                         <div className="rounded-xl border bg-background/95 backdrop-blur-md p-4 shadow-xl border-border max-w-[280px]">
                                             <div className="mb-2.5 pb-2 border-b border-border">
                                                 <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                                     {row.pole}
                                                 </span>
                                                 {row.pole?.trim().toLowerCase() !== row.service_nom?.trim().toLowerCase() && (
                                                     <h4 className="text-xs font-bold text-foreground mt-1.5 leading-snug break-words">
                                                         {row.service_nom}
                                                     </h4>
                                                 )}
                                             </div>
                                             <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                                                 <div className="flex items-center justify-between gap-6">
                                                     <span>Volume global :</span>
                                                     <span className="font-semibold text-foreground tabular-nums">
                                                         {row.nb_resultats.toLocaleString()}
                                                     </span>
                                                 </div>
                                                 <div className="flex items-center justify-between gap-6">
                                                     <span>Patients distincts :</span>
                                                     <span className="font-semibold text-foreground tabular-nums">
                                                         {row.nb_patients_distincts.toLocaleString()}
                                                     </span>
                                                 </div>
                                                 <div className="flex items-center justify-between gap-6">
                                                     <span>Tests distincts :</span>
                                                     <span className="font-semibold text-foreground tabular-nums">
                                                         {row.nb_tests_distincts.toLocaleString()}
                                                     </span>
                                                 </div>
                                                 <div className="flex items-center justify-between gap-6 pt-1 border-t border-border/50">
                                                     <span>Cas aberrants :</span>
                                                     <span className="font-bold text-destructive tabular-nums">
                                                         {row.nb_aberrants.toLocaleString()} ({row.pct_aberrants}%)
                                                     </span>
                                                 </div>
                                                 <div className="flex items-center justify-between gap-6">
                                                     <span>Moyenne générale :</span>
                                                     <span className="font-semibold text-foreground tabular-nums">
                                                         {Number(row.moyenne_generale).toFixed(2)}
                                                     </span>
                                                 </div>
                                             </div>
                                         </div>
                                     );
                                 }}
                             />
                            <Bar 
                                dataKey="nb_resultats" 
                                fill="var(--primary-700)" 
                                radius={[6, 6, 0, 0]}
                            >
                                <LabelList
                                    position="top"
                                    offset={10}
                                    className="fill-foreground font-semibold text-xs tabular-nums"
                                />
                            </Bar>
                        </BarChart>
                    </ChartContainer>
                )}
            </CardContent>
        </Card>
    )
}
