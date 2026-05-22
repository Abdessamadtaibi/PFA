import { ChartBarServices } from "@/components/chart-bar-services";
import { ChartPieInteractive } from "@/components/chart-pie-services-top-tests";
import { getServices } from "@/lib/services";

export default async function ServicesPage() {
    const services = await getServices();

    return (
        <div className="px-4 lg:px-6 space-y-6 pb-6 flex flex-col">
            <ChartBarServices data={services} />
            <ChartPieInteractive servicesData={services} />
        </div>
    );
}
