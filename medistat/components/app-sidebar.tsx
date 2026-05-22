'use client'
import * as React from "react"
import {
    IconCamera,
    IconChartBar,
    IconDashboard,
    IconDatabase,
    IconFileAi,
    IconFileDescription,
    IconFileWord,
    IconFolder,
    IconHelp,
    IconInnerShadowTop,
    IconListDetails,
    IconReport,
    IconSearch,
    IconSettings,
    IconUsers,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"

const data = {
    clinical: [
        {
            title: "Mes patients",
            url: "/dashboard/patients",
            icon: IconUsers,
        },
        {
            title: "Assistant IA",
            url: "/dashboard/assistant",
            icon: IconFileAi,
        },
    ],
    warehouse: [
        {
            title: "Activité",
            url: "/dashboard",
            icon: IconListDetails,
        },
        {
            title: "Services",
            url: "/dashboard/services",
            icon: IconChartBar,
        },
        {
            title: "Tests",
            url: "/dashboard/tests",
            icon: IconFolder,
        },
    ],
}

interface User {
    name: string
    email: string
    avatar: string
}

export function AppSidebar({ userData, ...props }: { userData: User } & React.ComponentProps<typeof Sidebar>) {
    return (
        <Sidebar collapsible="offcanvas" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            className="data-[slot=sidebar-menu-button]:p-1.5! h-10 flex items-center gap-2"
                        >
                            <a href="/" className="flex items-center gap-2">
                                <img src="/images/logo4.png" alt="Logo" className="w-6 h-6 object-contain" />
                                <span className="text-base font-semibold">MediStat</span>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain clinicalItems={data.clinical} warehouseItems={data.warehouse} />
            </SidebarContent>
            <SidebarFooter >
                <NavUser user={userData}  />
            </SidebarFooter>
        </Sidebar>
    )
}
