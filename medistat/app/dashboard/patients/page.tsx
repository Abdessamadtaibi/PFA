import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { AddPatientModal } from "@/components/add-patient-modal";
import { PatientsTableClient } from "@/components/patients-table-client";
import { IconUserPlus, IconUsers } from "@tabler/icons-react";

export default async function PatientsPage() {
    const session = await auth();
    const doctorId = session?.user?.id;
    const patients = await prisma.patient.findMany({
        where: {
            doctorId: doctorId || ""
        },
        orderBy: {
            createdAt: "desc"
        }
    });

    return (
        <div className="flex flex-col gap-6 p-4 lg:p-6 pb-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/60 pb-5">
                <div className="space-y-1">
                    <h1 className="text-md font-extrabold tracking-tight text-foreground flex items-center gap-2" style={{fontSize:"1.5rem"}}>
                        <IconUsers className="w-6 h-6 text-primary-700" />
                        Mes Patients
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Liste complète et gestion des patients enregistrés sous votre responsabilité.
                    </p>
                </div>
                
                <AddPatientModal>
                    <Button className="w-full sm:w-auto flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary-700 active:bg-primary-800 transition-all duration-200 shadow-soft cursor-pointer">
                        <IconUserPlus size={16} />
                        <span>Nouveau Patient</span>
                    </Button>
                </AddPatientModal>
            </div>

            {/* Interactive Patients Table */}
            <PatientsTableClient initialPatients={patients} />
        </div>
    );
}

