"use client"

import { CartesianGrid, Line, LineChart, XAxis, YAxis, Legend } from "recharts"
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
import type { AberrantTrend } from "@/lib/activity"

const poleColors = [
    "var(--primary-700)",
    "var(--primary-500)",
    "var(--primary-400)",
    "var(--primary-600)",
    "var(--primary-800)",
]

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export function ChartLineAberrants({ data }: { data: AberrantTrend[] }) {
    // 1. Get unique poles
    const poles = [...new Set(data.map((d) => d.pole))]

    // 2. Group data by Year and Month
    const periods = Array.from(new Set(data.map(d => `${d.annee}-${String(d.mois).padStart(2, '0')}`))).sort()
    
    const chartData = periods.map(periodStr => {
        const [anneeStr, moisStr] = periodStr.split('-')
        const annee = parseInt(anneeStr)
        const mois = parseInt(moisStr)
        
        const dataForPeriod = data.filter(d => d.annee === annee && d.mois === mois)
        
        const row: any = {
            period: periodStr,
            displayDate: `${months[mois - 1]}`,
            fullDate: `${dataForPeriod[0]?.mois_libelle || months[mois - 1]} ${annee}`,
        }
        
        // Populate percentages and raw data for each pole
        for (const d of dataForPeriod) {
            row[d.pole] = Number(d.pct_aberrants)
            row[`${d.pole}_details`] = d // store full object for tooltip
        }
        
        return row
    })

    // 3. Configure Chart Colors
    const chartConfig = Object.fromEntries(
        poles.map((pole, index) => [
            pole.replace(/[^a-zA-Z0-9]/g, "_"),
            { label: pole, color: poleColors[index % poleColors.length] },
        ])
    ) as ChartConfig

    return (
        <Card>
            <CardHeader>
                <CardTitle>Tendance des aberrants par pôle</CardTitle>
                <CardDescription>Pourcentage d'aberrants par mois</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="aspect-auto h-[400px] w-full">
                    <LineChart
                        accessibilityLayer
                        data={chartData}
                        margin={{ left: 12, right: 12, top: 24, bottom: 24 }}
                    >
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <YAxis domain={['auto', 'auto']} hide />
                        <XAxis
                            dataKey="displayDate"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) return null
                                const dataObj = payload[0].payload
                                return (
                                    <div className="rounded-lg border bg-background p-3 text-sm shadow-md min-w-[200px]">
                                        <p className="mb-2 font-semibold border-b pb-1">{dataObj.fullDate}</p>
                                        <div className="flex flex-col gap-2">
                                            {payload.map((entry: any, index: number) => {
                                                const details = dataObj[`${entry.dataKey}_details`]
                                                return (
                                                    <div key={index} className="flex flex-col gap-0.5">
                                                        <div className="flex items-center justify-between gap-4">
                                                            <div className="flex items-center gap-2">
                                                                <div 
                                                                    className="h-2.5 w-2.5 rounded-full" 
                                                                    style={{ backgroundColor: entry.color }}
                                                                />
                                                                <span className="font-medium text-muted-foreground text-xs">{entry.name}</span>
                                                            </div>
                                                            <span className="font-bold">{Number(entry.value).toFixed(2)}%</span>
                                                        </div>
                                                        {details && (
                                                            <div className="flex justify-between pl-4.5 text-[10px] text-muted-foreground">
                                                                <span>Tests: {details.nb_tests?.toLocaleString()}</span>
                                                                <span>Aberrants: {details.nb_aberrants?.toLocaleString()}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )
                            }}
                        />
                        <Legend 
                            wrapperStyle={{ paddingTop: '20px' }}
                            iconType="circle"
                        />
                        {poles.map((pole) => {
                            const configKey = pole.replace(/[^a-zA-Z0-9]/g, "_")
                            return (
                                <Line
                                    key={pole}
                                    dataKey={pole}
                                    name={pole}
                                    type="monotone"
                                    stroke={`var(--color-${configKey})`}
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 6 }}
                                />
                            )
                        })}
                    </LineChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
