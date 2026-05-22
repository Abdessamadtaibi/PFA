"use client"

import React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { IconFilter } from "@tabler/icons-react"

interface TestSelectorProps {
    testNames: string[]
    activeTest: string
}

export function TestSelector({ testNames, activeTest }: TestSelectorProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const handleValueChange = (val: string) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set("test_nom", val)
        router.push(`/dashboard/tests?${params.toString()}`)
    }

    return (
        <div className="flex items-center gap-2.5 bg-card border border-border p-3.5 rounded-2xl shadow-xs w-full sm:w-auto">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground shrink-0">
                <IconFilter className="w-4 h-4 text-primary-700" />
                <span>Test Biologique Actif :</span>
            </div>
            <Select value={activeTest} onValueChange={handleValueChange}>
                <SelectTrigger className="w-full sm:w-[280px] h-9 cursor-pointer text-xs font-semibold border-border bg-background focus:ring-1 focus:ring-primary-700">
                    <SelectValue placeholder="Sélectionner un test" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                    {testNames.map((name) => (
                        <SelectItem key={name} value={name} className="text-xs font-medium cursor-pointer">
                            {name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}
