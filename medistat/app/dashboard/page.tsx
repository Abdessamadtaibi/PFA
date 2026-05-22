import { SectionCards } from "@/components/section-cards";
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { ChartLineAberrants } from "@/components/chart-line-aberrants";
import {getMonthlyActivity, getAberrantTrend, getTopTests} from "@/lib/activity";
import {ChartBarLabelCustom} from "@/components/chart-bar-label-custom";
import {ChartBarDemographics} from "@/components/chart-bar-demographics";

export default async function Page() {
    const activity = await getMonthlyActivity();
    const aberrantTrend = await getAberrantTrend();
    const topTests = await getTopTests();

    return (
        <>
            <div className="px-4 lg:px-6">
                <ChartAreaInteractive data={activity} />
            </div>
            <div className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-2 lg:px-6 lg:gap-6 pb-6">
                <ChartBarLabelCustom data={topTests} />
                <ChartBarDemographics testNames={topTests.map((t) => t.test_nom)} />
            </div>
            <div className="px-4 lg:px-6 pb-4 lg:pb-6">
                <ChartLineAberrants data={aberrantTrend} />
            </div>
        </>
    );
}