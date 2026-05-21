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
    navMain: [
        {
            title: "Activity",
            url: "/dashboard",
            icon: IconListDetails,
        },
        {
            title: "Services",
            url: "/dachboard/services",
            icon: IconChartBar,
        },
        {
            title: "Tests",
            url: "/dachboard/tests",
            icon: IconFolder,
        },
        {
            title: "Mes patients",
            url: "/dachboard/patients",
            icon: IconUsers,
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
        <Sidebar collapsible="offcanvas" {...props} style={{padding:"1.5rem 0.75rem"}}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            className="data-[slot=sidebar-menu-button]:p-1.5!"
                        >
                            <a href="/">
                                <span className="text-base font-semibold">MediStat</span>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={data.navMain} />
            </SidebarContent>
            <SidebarFooter >
                <NavUser user={userData}  />
            </SidebarFooter>
        </Sidebar>
    )
}
