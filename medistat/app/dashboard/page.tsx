import { auth }         from "@/auth";
import { redirect }     from "next/navigation";
import { AppSidebar }   from "@/components/app-sidebar";
import { SiteHeader }   from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {SectionCards} from "@/components/section-cards"
import {ChartAreaInteractive} from "@/components/chart-area-interactive";
import {ChartBarLabelCustom} from "@/components/chart-bar-label-custom";
import {ChartBarDemographics} from "@/components/chart-bar-demographics";
import {ChartLineAberrants} from "@/components/chart-line-aberrants";
import {DataTable} from "@/components/data-table";
import {getDashboardKPIs} from "@/lib/kpis";
import {getMonthlyActivity, getTopTests, getAberrantTrend} from "@/lib/activity";


export default async function Page() {
    const session = await auth();
    if (!session) redirect("/login");
    if (session.user.role !== "MEDECIN" && session.user.role !== "ADMIN") redirect("/");

    const kpis = await getDashboardKPIs();

    const UserData = {
        name: session.user.name ?? "Médecin",
        email: session.user.email ?? "",
        avatar: session.user.image ?? "",
    }

    const activity = await getMonthlyActivity();
    const topTests = await getTopTests();
    const aberrantTrend = await getAberrantTrend();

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
                    
                    <div className="px-4 lg:px-6">
                        <ChartAreaInteractive data={activity} />
                    </div>
                    
                    <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-2 lg:px-6 lg:gap-6">
                        <ChartBarLabelCustom data={topTests} />
                        <ChartBarDemographics testNames={topTests.map((t) => t.test_nom)} />
                    </div>
                    
                    <div className="px-4 lg:px-6 pb-4 lg:pb-6">
                        <ChartLineAberrants data={aberrantTrend} />
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}