"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
    Card,
    CardAction,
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
import {
    ToggleGroup,
    ToggleGroupItem,
} from "@/components/ui/toggle-group"
import type { MonthlyActivity } from "@/lib/activity";

const chartConfig = {
    nb_resultats: {
        label: "Résultats",
        color: "var(--primary-700)",
    },
    pct_aberrants: {
        label: "% Aberrants",
        color: "#08967C",
    },
} satisfies ChartConfig

export function ChartAreaInteractive({ data }: { data: MonthlyActivity[] }) {
    const [metric, setMetric] = React.useState("nb_resultats")

    const sortedData = [...data].sort((a, b) =>
        a.annee === b.annee ? a.mois - b.mois : a.annee - b.annee
    )

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

    return (
        <Card className="@container/card">
            <CardHeader>
                <CardTitle>Activité mensuelle</CardTitle>
                <CardDescription>
                    {metric === "nb_resultats"
                        ? "Nombre de résultats par mois"
                        : "Pourcentage de résultats aberrants"}
                </CardDescription>
                <CardAction>
                    <ToggleGroup
                        type="single"
                        value={metric}
                        onValueChange={(v) => v && setMetric(v)}
                        variant="outline"
                        className="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
                    >
                        <ToggleGroupItem value="nb_resultats">Résultats</ToggleGroupItem>
                        <ToggleGroupItem value="pct_aberrants">% Aberrants</ToggleGroupItem>
                    </ToggleGroup>
                    <Select value={metric} onValueChange={setMetric}>
                        <SelectTrigger
                            className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
                            size="sm"
                            aria-label="Select a value"
                        >
                            <SelectValue placeholder="Résultats" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="nb_resultats" className="rounded-lg">
                                Résultats
                            </SelectItem>
                            <SelectItem value="pct_aberrants" className="rounded-lg">
                                % Aberrants
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </CardAction>
            </CardHeader>
            <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
                <ChartContainer
                    config={chartConfig}
                    className="aspect-auto h-[250px] w-full"
                >
                    <AreaChart data={sortedData}>
                        <defs>
                            <linearGradient id="fillResults" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-nb_resultats)"
                                    stopOpacity={1.0}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-nb_resultats)"
                                    stopOpacity={0.1}
                                />
                            </linearGradient>
                            <linearGradient id="fillAberrants" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                    offset="5%"
                                    stopColor="var(--color-pct_aberrants)"
                                    stopOpacity={0.8}
                                />
                                <stop
                                    offset="95%"
                                    stopColor="var(--color-pct_aberrants)"
                                    stopOpacity={0.1}
                                />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} />
                        <YAxis domain={['auto', 'auto']} hide />
                        <XAxis
                            dataKey="mois"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            minTickGap={16}
                            tickFormatter={(m: number) => months[m - 1] ?? m}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const row = payload[0].payload as MonthlyActivity;
                                return (
                                    <div className="rounded-lg border bg-background p-3 shadow-xs">
                                        <p className="mb-2 text-sm font-medium">{row.mois_libelle} {row.annee}</p>
                                        <div className="flex flex-col gap-1 text-sm">
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Résultats</span>
                                                <span className="font-medium tabular-nums">{row.nb_resultats.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Patients</span>
                                                <span className="font-medium tabular-nums">{row.nb_patients_distincts.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">Aberrants</span>
                                                <span className="font-medium tabular-nums">{row.nb_aberrants.toLocaleString()}</span>
                                            </div>
                                            <div className="flex items-center justify-between gap-8">
                                                <span className="text-muted-foreground">% Aberrants</span>
                                                <span className="font-medium tabular-nums">{Number(row.pct_aberrants).toFixed(2)}%</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }}
                        />
                        <Area
                            dataKey={metric}
                            type="natural"
                            fill={metric === "nb_resultats" ? "url(#fillResults)" : "url(#fillAberrants)"}
                            stroke={metric === "nb_resultats" ? "var(--color-nb_resultats)" : "var(--color-pct_aberrants)"}
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
