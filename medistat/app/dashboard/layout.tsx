import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {SectionCards} from "@/components/section-cards";
import {getDashboardKPIs} from "@/lib/kpis";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();
    if (!session) redirect("/login");
    if (session.user.role !== "MEDECIN" && session.user.role !== "ADMIN") redirect("/");

    const UserData = {
        name: session.user.name ?? "Médecin",
        email: session.user.email ?? "",
        avatar: session.user.image ?? "",
    };
    const kpis = await getDashboardKPIs();
    return (
        <SidebarProvider
            style={{
                "--sidebar-width": "calc(var(--spacing) * 72)",
                "--header-height": "calc(var(--spacing) * 12)",
            } as React.CSSProperties}
        >
            <AppSidebar variant="inset" userData={UserData} />
            <SidebarInset>
                <SiteHeader />
                <div className="flex flex-1 flex-col py-4 gap-4 lg:py-6 lg:gap-6">
                    <div className="@container/main px-4 lg:px-6">
                        <SectionCards data={kpis} />
                    </div>
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
