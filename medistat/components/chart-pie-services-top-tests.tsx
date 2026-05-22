"use client"

import * as React from "react"
import { Cell, Label, Pie, PieChart, Sector } from "recharts"
import type { PieSectorShapeProps } from "recharts/types/polar/Pie"
import type { Service, ServiceTopTests } from "@/lib/services"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from "@/components/ui/card"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/components/ui/chart"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { IconStethoscope, IconListDetails, IconLoader, IconAlertCircle } from "@tabler/icons-react"

export const description = "Un diagramme circulaire interactif affichant les analyses phares par service clinique."

const COLORS = [
    "var(--primary-700)",
    "var(--primary-500)",
    "var(--primary-400)",
    "var(--primary-600)",
    "var(--primary-800)",
    "var(--primary-300)",
    "var(--primary-900)",
    "var(--primary-200)",
    "var(--chart-2)",
    "var(--chart-4)"
]

export function ChartPieInteractive({ servicesData = [] }: { servicesData: Service[] }) {
    const id = "pie-interactive-services"
    
    // Extraire la liste unique des services cliniques
    const servicesList = React.useMemo(() => {
        if (!servicesData || servicesData.length === 0) return []
        return Array.from(new Set(servicesData.map(s => s.service_nom))).sort()
    }, [servicesData])

    // State pour le service sélectionné
    const [selectedService, setSelectedService] = React.useState<string>("")
    
    // Initialiser le premier service de la liste
    React.useEffect(() => {
        if (servicesList.length > 0 && !selectedService) {
            setSelectedService(servicesList[0])
        }
    }, [servicesList, selectedService])

    // States de chargement et données
    const [topTests, setTopTests] = React.useState<ServiceTopTests[]>([])
    const [loading, setLoading] = React.useState<boolean>(false)
    const [error, setError] = React.useState<string | null>(null)
    const [activeIndex, setActiveIndex] = React.useState<number>(0)

    // Charger les analyses les plus fréquentes pour le service sélectionné
    React.useEffect(() => {
        if (!selectedService) return

        let isMounted = true
        setLoading(true)
        setError(null)
        setActiveIndex(0)

        fetch(`/api/dashboard/services/top-tests?service=${encodeURIComponent(selectedService)}`)
            .then(res => {
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
                return res.json()
            })
            .then(json => {
                if (isMounted) {
                    const rows = (json.data || []).map((row: any) => ({
                        ...row,
                        nb_resultats: Number(row.nb_resultats),
                        nb_patients: Number(row.nb_patients),
                        moyenne_resultat: Number(row.moyenne_resultat),
                        nb_aberrants: Number(row.nb_aberrants),
                        pct_aberrants: Number(row.pct_aberrants)
                    }))
                    setTopTests(rows)
                    setLoading(false)
                }
            })
            .catch(err => {
                if (isMounted) {
                    console.error("Failed to fetch service top tests:", err)
                    setError("Impossible de charger les analyses pour ce service")
                    setLoading(false)
                }
            })

        return () => {
            isMounted = false
        }
    }, [selectedService])

    // Calculer le volume total pour le label central
    const totalVolume = React.useMemo(() => {
        return topTests.reduce((sum, item) => sum + item.nb_resultats, 0)
    }, [topTests])

    // Préparer la config de graphiques dynamiques pour Shadcn Chart
    const chartConfig = React.useMemo(() => {
        const config: ChartConfig = {
            nb_resultats: {
                label: "Volume d'analyses",
            }
        }
        topTests.forEach((test, idx) => {
            config[test.test_nom] = {
                label: test.test_nom,
                color: COLORS[idx % COLORS.length]
            }
        })
        return config
    }, [topTests])

    // Préparer les données pour le camembert
    const pieData = React.useMemo(() => {
        return topTests.map((test, idx) => ({
            ...test,
            fill: COLORS[idx % COLORS.length]
        }))
    }, [topTests])

    // Rendu custom du secteur actif
    const renderPieShape = React.useCallback(
        ({ index, outerRadius = 0, ...props }: PieSectorShapeProps) => {
            if (index === activeIndex) {
                return (
                    <g>
                        <Sector {...props} outerRadius={outerRadius + 8} />
                        <Sector
                            {...props}
                            outerRadius={outerRadius + 18}
                            innerRadius={outerRadius + 10}
                        />
                    </g>
                )
            }
            return <Sector {...props} outerRadius={outerRadius} />
        },
        [activeIndex]
    )

    if (servicesList.length === 0) {
        return null
    }

    return (
        <Card className="border border-border">
            <CardHeader className="flex flex-col gap-4 pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1">
                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                            <IconStethoscope className="w-5 h-5 text-primary" />
                            Répartition des Analyses Phares
                        </CardTitle>
                        <CardDescription>
                            Top 10 des tests les plus prescrits dans le service sélectionné
                        </CardDescription>
                    </div>

                    {/* Sélecteur Dropdown Rapide pour Desktop/Mobile */}
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        <span className="text-xs text-muted-foreground font-medium hidden md:inline">Service actif :</span>
                        <Select value={selectedService} onValueChange={setSelectedService}>
                            <SelectTrigger className="w-[240px] h-9 cursor-pointer text-xs font-semibold">
                                <SelectValue placeholder="Choisir un service" />
                            </SelectTrigger>
                            <SelectContent className="max-h-[300px]">
                                {servicesList.map((service) => (
                                    <SelectItem key={service} value={service} className="text-xs">
                                        {service}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex flex-col md:flex-row items-center justify-center gap-8 py-6 min-h-[360px]">
                {loading ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
                        <IconLoader className="w-8 h-8 animate-spin text-primary" />
                        <span className="text-sm font-medium">Chargement des données de laboratoire...</span>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-12 text-destructive">
                        <IconAlertCircle className="w-8 h-8" />
                        <span className="text-sm font-semibold">{error}</span>
                    </div>
                ) : topTests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm">
                        Aucune analyse enregistrée pour le service {selectedService}.
                    </div>
                ) : (
                    <>
                        {/* Camembert Interactif */}
                        <div className="relative flex-1 max-w-[300px]">
                            <ChartContainer
                                config={chartConfig}
                                className="mx-auto aspect-square w-full"
                            >
                                <PieChart>
                                    <ChartTooltip
                                        cursor={false}
                                        content={<ChartTooltipContent hideLabel />}
                                    />
                                    <Pie
                                        data={pieData}
                                        dataKey="nb_resultats"
                                        nameKey="test_nom"
                                        innerRadius={65}
                                        outerRadius={85}
                                        strokeWidth={4}
                                        stroke="hsl(var(--background))"
                                        activeIndex={activeIndex}
                                        onMouseEnter={(_, index) => setActiveIndex(index)}
                                        shape={renderPieShape}
                                        className="outline-none"
                                    >
                                        <Label
                                            content={({ viewBox }) => {
                                                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                                    return (
                                                        <text
                                                            x={viewBox.cx}
                                                            y={viewBox.cy}
                                                            textAnchor="middle"
                                                            dominantBaseline="middle"
                                                        >
                                                            <tspan
                                                                x={viewBox.cx}
                                                                y={viewBox.cy}
                                                                className="fill-foreground text-3xl font-extrabold tabular-nums"
                                                            >
                                                                {totalVolume.toLocaleString()}
                                                            </tspan>
                                                            <tspan
                                                                x={viewBox.cx}
                                                                y={(viewBox.cy || 0) + 24}
                                                                className="fill-muted-foreground text-xs font-semibold uppercase tracking-wider"
                                                            >
                                                                Analyses
                                                            </tspan>
                                                        </text>
                                                    )
                                                }
                                            }}
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                        </div>

                        {/* Légende interactive et Statistiques détaillées */}
                        <div className="flex flex-col gap-2.5 w-full md:w-auto md:min-w-[280px] flex-1 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
                            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                                Répartition par Test
                            </span>
                            {pieData.map((test, index) => {
                                const percentage = totalVolume > 0 ? ((test.nb_resultats / totalVolume) * 100).toFixed(1) : "0"
                                return (
                                    <button
                                        key={test.test_nom}
                                        onClick={() => setActiveIndex(index)}
                                        className={`flex items-center justify-between p-2 rounded-lg text-left transition-all duration-200 cursor-pointer ${
                                            activeIndex === index
                                                ? "bg-muted shadow-xs scale-102"
                                                : "hover:bg-muted/40"
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="w-3 h-3 rounded-full shrink-0"
                                                style={{ backgroundColor: test.fill }}
                                            />
                                            <span className={`text-xs font-medium truncate max-w-[150px] ${
                                                activeIndex === index ? "text-foreground font-semibold" : "text-muted-foreground"
                                            }`}>
                                                {test.test_nom}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold tabular-nums">
                                            <span>{test.nb_resultats.toLocaleString()}</span>
                                            <span className="text-primary/70 bg-primary/10 px-1.5 py-0.5 rounded-sm text-[10px]">
                                                {percentage}%
                                            </span>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    </>
                )}
            </CardContent>
            
        </Card>
    )
}
