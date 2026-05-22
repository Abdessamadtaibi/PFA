"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { IconCirclePlusFilled, IconMail, type Icon } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from "@/components/ui/sidebar"
import { AddPatientModal } from "@/components/add-patient-modal"

export function NavMain({
                            clinicalItems,
                            warehouseItems,
                        }: {
    clinicalItems: {
        title: string
        url: string
        icon?: Icon
    }[]
    warehouseItems: {
        title: string
        url: string
        icon?: Icon
    }[]
}) {
    const pathname = usePathname()

    return (
        <div className="flex flex-col gap-3 py-2">
            {/* Espace Clinique */}
            <SidebarGroup>
                <SidebarGroupLabel className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-2">
                    Espace Clinique
                </SidebarGroupLabel>
                <SidebarGroupContent className="flex flex-col gap-2">
                    <SidebarMenu>
                        <SidebarMenuItem className="px-2 py-0.5 mb-1.5">
                            <AddPatientModal>
                                <Button
                                    className="w-full justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary-700 hover:text-primary-foreground active:bg-primary-800 transition-all duration-200 shadow-soft cursor-pointer py-2 h-9 rounded-xl font-semibold text-xs"
                                >
                                    <IconCirclePlusFilled size={16} />
                                    <span>Ajouter patient</span>
                                </Button>
                            </AddPatientModal>
                        </SidebarMenuItem>
                    </SidebarMenu>
                    <SidebarMenu>
                        {clinicalItems.map((item) => {
                            const isActive = pathname === item.url || (item.url !== "/dashboard" && pathname.startsWith(item.url))
                            return (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild tooltip={item.title} isActive={isActive}>
                                        <Link href={item.url}>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )
                        })}
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>

            <SidebarSeparator className="my-1.5 mx-4 opacity-60" />

            {/* Entrepôt de Données */}
            <SidebarGroup>
                <SidebarGroupLabel className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-2">
                    Entrepôt de Données
                </SidebarGroupLabel>
                <SidebarGroupContent>
                    <SidebarMenu>
                        {warehouseItems.map((item) => {
                            const isActive = pathname === item.url || (item.url !== "/dashboard" && pathname.startsWith(item.url))
                            return (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild tooltip={item.title} isActive={isActive}>
                                        <Link href={item.url}>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )
                        })}
                    </SidebarMenu>
                </SidebarGroupContent>
            </SidebarGroup>
        </div>
    )
}


