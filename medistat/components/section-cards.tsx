"use client";

import { usePathname } from "next/navigation";
import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface KpiCard {
    title: string;
    value: number;
    trend: "up" | "down";
}

export function SectionCards({ data }: { data: KpiCard[] }) {
    const pathname = usePathname();

    if (pathname === "/dashboard/assistant" || pathname === "/dashboard/patients") {
        return null;
    }

    return (
        <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
            {data.map((card) => (
                <Card key={card.title}>
                    <CardHeader>
                        <CardDescription>{card.title}</CardDescription>
                        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                            {card.value}
                        </CardTitle>
                    </CardHeader>
                    <CardFooter className="flex-col items-start gap-1.5 text-sm">
                        <div className="line-clamp-1 flex gap-2 font-medium">
                            {card.trend === "up"
                                ? <IconTrendingUp  className="text-green-500 w-4 h-4" />
                                : <IconTrendingDown className="text-red-500 w-4 h-4" />
                            }
                            {card.title}
                        </div>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}