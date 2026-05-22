import React from "react"
import { getTopTests } from "@/lib/activity"
import { getTestStat, getTestEvolution } from "@/lib/tests"
import { TestSelector } from "@/components/test-selector"
import { ChartAreaTestEvolution } from "@/components/chart-area-test-evolution"
import { ChartRadarTestStats } from "@/components/chart-radar-test-stats"
import { IconFlask, IconTrendingUp } from "@tabler/icons-react"

interface PageProps {
    searchParams: Promise<{
        test_nom?: string
    }>
}

export default async function TestsPage({ searchParams }: PageProps) {
    // 1. Fetch the cached tests list from the activity page's top-tests
    const topTests = await getTopTests()
    const testNames = topTests.map((t) => t.test_nom)

    // 2. Resolve the selected test or default to the first cached test
    const resolvedParams = await searchParams
    const activeTest = resolvedParams.test_nom || testNames[0] || ""

    // 3. Fetch stats and evolution data for the active test
    const statsData = activeTest ? await getTestStat(activeTest) : []
    const evolutionData = activeTest ? await getTestEvolution(activeTest) : []

    const testStats = statsData[0] || null

    return (
        <div className="flex flex-col gap-6 p-4 lg:p-6 pb-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/60 pb-5">
                <div className="space-y-1">
                    <h1 className="text-md font-extrabold tracking-tight text-foreground flex items-center gap-2" style={{fontSize:"1.5rem"}}>
                        <IconFlask className="w-6 h-6 text-primary-700" />
                        Analyses &amp; Métriques Biologiques
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Suivi temporel et profil statistique avancé par type de test de laboratoire.
                    </p>
                </div>

                {/* Test Selector Dropdown */}
                <TestSelector testNames={testNames} activeTest={activeTest} />
            </div>

            {activeTest ? (
                <div className="flex flex-col gap-6 w-full">
                    {/* Evolution Area Chart */}
                    <div className="w-full">
                        <ChartAreaTestEvolution 
                            evolutionData={evolutionData} 
                            testName={activeTest} 
                        />
                    </div>

                    {/* Statistical Radar Chart */}
                    <div className="w-full">
                        <ChartRadarTestStats 
                            stats={testStats} 
                            testName={activeTest} 
                        />
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground text-sm border border-dashed rounded-3xl">
                    <IconFlask className="w-12 h-12 mb-3 text-muted-foreground/40 animate-pulse" />
                    Aucun test biologique disponible. Veuillez vérifier les données sources.
                </div>
            )}
        </div>
    )
}
