"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { PatientActions } from "@/components/patient-actions"
import { 
    IconUsers, 
    IconPhone, 
    IconMapPin, 
    IconNotes, 
    IconPlus, 
    IconPencil, 
    IconTrash, 
    IconCalendar, 
    IconFlask, 
    IconAlertTriangle, 
    IconSearch, 
    IconFilter, 
    IconLoader2,
    IconStethoscope
} from "@tabler/icons-react"

interface Patient {
    id: string
    externalPatientId: string
    fullName: string | null
    sex: "M" | "F"
    age: number
    phone: string | null
    address: string | null
    notes: string | null
    createdAt: Date | string
}

interface AnalysisResult {
    id: string
    testName: string
    resultValue: number | string | { toString: () => string }
    service: string | null
    pole: string | null
    resultDate: string | Date
    isAberrant: boolean
}

export function PatientsTableClient({ initialPatients }: { initialPatients: Patient[] }) {
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [patients, setPatients] = useState<Patient[]>(initialPatients)
    
    // Search & Filter States
    const [searchQuery, setSearchQuery] = useState("")
    const [sexFilter, setSexFilter] = useState<"ALL" | "M" | "F">("ALL")
    
    // Selected Patient and Sheet Drawer State
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
    const [sheetOpen, setSheetOpen] = useState(false)
    const [results, setResults] = useState<AnalysisResult[]>([])
    const [loadingResults, setLoadingResults] = useState(false)
    
    // Test CRUD Modals States
    const [addDialogOpen, setAddDialogOpen] = useState(false)
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [loadingAction, setLoadingAction] = useState(false)
    
    // Form States
    const [selectedTest, setSelectedTest] = useState<AnalysisResult | null>(null)
    const [testFormData, setTestFormData] = useState({
        testName: "",
        resultValue: "",
        service: "",
        pole: "",
        resultDate: "",
        isAberrant: false
    })

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        setPatients(initialPatients)
    }, [initialPatients])

    // Filter patients list
    const filteredPatients = patients.filter((patient) => {
        const matchesSearch = 
            (patient.fullName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
            patient.externalPatientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (patient.phone || "").includes(searchQuery)
        
        const matchesSex = sexFilter === "ALL" || patient.sex === sexFilter
        
        return matchesSearch && matchesSex
    })

    // Fetch tests of the selected patient
    const fetchResults = async (patientId: string) => {
        setLoadingResults(true)
        try {
            const res = await fetch(`/api/patients/${patientId}/results`)
            const json = await res.json()
            if (!res.ok) {
                throw new Error(json.message || "Impossible de récupérer les résultats.")
            }
            setResults(json.data || [])
        } catch (error: any) {
            toast.error(error.message || "Erreur lors du chargement des tests.")
        } finally {
            setLoadingResults(false)
        }
    }

    // Row Click Handler (opens detail drawer)
    const handleRowClick = (patient: Patient, e: React.MouseEvent) => {
        const target = e.target as HTMLElement
        // Exclude cells housing dropdown buttons, action triggers, or icons to prevent overlapping actions
        if (
            target.closest(".actions-cell") || 
            target.closest("button") || 
            target.closest('[role="menuitem"]') || 
            target.closest("a")
        ) {
            return
        }
        setSelectedPatient(patient)
        setSheetOpen(true)
        fetchResults(patient.id)
    }

    // Open Add Dialog
    const handleOpenAddDialog = () => {
        // Set default date to today's date formatted YYYY-MM-DD in local time
        const today = new Date()
        const localDate = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0')
        
        setTestFormData({
            testName: "",
            resultValue: "",
            service: "",
            pole: "",
            resultDate: localDate,
            isAberrant: false
        })
        setAddDialogOpen(true)
    }

    // Handle Create Submit
    const handleAddSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedPatient) return

        if (!testFormData.testName.trim()) {
            toast.error("Le nom du test est requis.")
            return
        }
        const valNum = parseFloat(testFormData.resultValue)
        if (isNaN(valNum)) {
            toast.error("La valeur du résultat doit être un nombre valide.")
            return
        }
        if (!testFormData.resultDate) {
            toast.error("La date du test est requise.")
            return
        }

        setLoadingAction(true)
        try {
            const res = await fetch(`/api/patients/${selectedPatient.id}/results`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    testName: testFormData.testName,
                    resultValue: valNum,
                    service: testFormData.service || undefined,
                    pole: testFormData.pole || undefined,
                    resultDate: testFormData.resultDate,
                    isAberrant: testFormData.isAberrant
                })
            })
            
            const json = await res.json()
            if (!res.ok) {
                throw new Error(json.message || "Erreur lors de la création de l'analyse.")
            }

            toast.success("Test ajouté avec succès !")
            setAddDialogOpen(false)
            // Refresh results list locally
            fetchResults(selectedPatient.id)
            router.refresh()
        } catch (error: any) {
            toast.error(error.message || "Erreur de création.")
        } finally {
            setLoadingAction(false)
        }
    }

    // Open Edit Dialog
    const handleOpenEditDialog = (test: AnalysisResult) => {
        setSelectedTest(test)
        
        // Format date string to YYYY-MM-DD
        let formattedDate = ""
        if (test.resultDate) {
            const d = new Date(test.resultDate)
            if (!isNaN(d.getTime())) {
                formattedDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
            }
        }

        // Decimal formatting
        let rawVal = ""
        if (test.resultValue !== undefined && test.resultValue !== null) {
            rawVal = test.resultValue.toString()
        }

        setTestFormData({
            testName: test.testName || "",
            resultValue: rawVal,
            service: test.service || "",
            pole: test.pole || "",
            resultDate: formattedDate,
            isAberrant: test.isAberrant || false
        })
        setEditDialogOpen(true)
    }

    // Handle Edit Submit
    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedPatient || !selectedTest) return

        if (!testFormData.testName.trim()) {
            toast.error("Le nom du test est requis.")
            return
        }
        const valNum = parseFloat(testFormData.resultValue)
        if (isNaN(valNum)) {
            toast.error("La valeur du résultat doit être un nombre valide.")
            return
        }
        if (!testFormData.resultDate) {
            toast.error("La date du test est requise.")
            return
        }

        setLoadingAction(true)
        try {
            const res = await fetch(`/api/patients/${selectedPatient.id}/results/${selectedTest.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    testName: testFormData.testName,
                    resultValue: valNum,
                    service: testFormData.service || undefined,
                    pole: testFormData.pole || undefined,
                    resultDate: testFormData.resultDate,
                    isAberrant: testFormData.isAberrant
                })
            })

            const json = await res.json()
            if (!res.ok) {
                throw new Error(json.message || "Erreur lors de la modification de l'analyse.")
            }

            toast.success("Test mis à jour avec succès !")
            setEditDialogOpen(false)
            fetchResults(selectedPatient.id)
            router.refresh()
        } catch (error: any) {
            toast.error(error.message || "Erreur de modification.")
        } finally {
            setLoadingAction(false)
        }
    }

    // Open Delete Confirmation
    const handleOpenDeleteDialog = (test: AnalysisResult) => {
        setSelectedTest(test)
        setDeleteDialogOpen(true)
    }

    // Handle Delete Action
    const handleDeleteAction = async () => {
        if (!selectedPatient || !selectedTest) return
        
        setLoadingAction(true)
        try {
            const res = await fetch(`/api/patients/${selectedPatient.id}/results/${selectedTest.id}`, {
                method: "DELETE"
            })
            const json = await res.json()
            if (!res.ok) {
                throw new Error(json.message || "Erreur lors de la suppression.")
            }

            toast.success("Test supprimé avec succès !")
            setDeleteDialogOpen(false)
            fetchResults(selectedPatient.id)
            router.refresh()
        } catch (error: any) {
            toast.error(error.message || "Erreur de suppression.")
        } finally {
            setLoadingAction(false)
        }
    }

    const formatDateFrench = (dateVal: string | Date) => {
        const d = new Date(dateVal)
        if (isNaN(d.getTime())) return "—"
        return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" })
    }

    if (!mounted) {
        return null
    }

    return (
        <div className="flex flex-col gap-5 w-full">
            {/* Search & Filter bar - premium aesthetics */}
            <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-border bg-card/65 backdrop-blur-md shadow-soft">
                <div className="relative flex-1">
                    <IconSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/60" />
                    <Input
                        placeholder="Rechercher par nom, identifiant externe ou téléphone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 h-10 border-border bg-card/85 focus-visible:ring-primary/20"
                    />
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <IconFilter size={15} />
                        <span>Sexe:</span>
                    </div>
                    <Select 
                        value={sexFilter} 
                        onValueChange={(val) => setSexFilter(val as "ALL" | "M" | "F")}
                    >
                        <SelectTrigger className="w-[140px] h-10 border-border bg-card/85">
                            <SelectValue placeholder="Sexe" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Tous</SelectItem>
                            <SelectItem value="M">Masculin</SelectItem>
                            <SelectItem value="F">Féminin</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Patients Table Card */}
            <Card className="border border-border shadow-soft bg-gradient-to-t from-primary/5 to-card overflow-hidden">
                <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-bold text-primary-700">Détails des dossiers patients</CardTitle>
                    <CardDescription>
                        Consultez ou gérez les coordonnées et antécédents médicaux. Cliquez sur une ligne pour afficher l'historique de ses tests.
                    </CardDescription>
                </CardHeader>
                
                <CardContent className="p-0">
                    {filteredPatients.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                            <div className="p-4 bg-muted rounded-full text-muted-foreground mb-4">
                                <IconUsers size={32} />
                            </div>
                            <h3 className="text-lg font-semibold">Aucun patient trouvé</h3>
                            <p className="text-sm text-muted-foreground max-w-sm mt-1">
                                Aucun patient ne correspond à vos critères de recherche.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent border-b border-border/80">
                                        <TableHead className="font-semibold pl-6 text-primary-700 w-[120px]">ID Externe</TableHead>
                                        <TableHead className="font-semibold text-primary-700">Nom Complet</TableHead>
                                        <TableHead className="font-semibold text-primary-700">Sexe</TableHead>
                                        <TableHead className="font-semibold text-primary-700">Âge</TableHead>
                                        <TableHead className="font-semibold text-primary-700">Téléphone</TableHead>
                                        <TableHead className="font-semibold text-primary-700">Adresse</TableHead>
                                        <TableHead className="font-semibold text-primary-700">Notes</TableHead>
                                        <TableHead className="font-semibold pr-6 text-right text-primary-700 w-[110px]">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredPatients.map((patient) => (
                                        <TableRow 
                                            key={patient.id} 
                                            onClick={(e) => handleRowClick(patient, e)}
                                            className="hover:bg-primary/5 transition-colors border-b border-border/40 cursor-pointer duration-150 group"
                                        >
                                            <TableCell className="font-semibold pl-6 text-primary group-hover:text-primary-800">
                                                {patient.externalPatientId}
                                            </TableCell>
                                            <TableCell className="font-semibold text-foreground group-hover:text-primary-800 transition-colors">
                                                {patient.fullName || "—"}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={patient.sex === "M" ? "border-blue-200 text-blue-700 bg-blue-50/50 hover:bg-blue-50/50" : "border-rose-200 text-rose-700 bg-rose-50/50 hover:bg-rose-50/50"}>
                                                    {patient.sex === "M" ? "Masculin" : "Féminin"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="tabular-nums font-medium">
                                                {patient.age} ans
                                            </TableCell>
                                            <TableCell className="text-muted-foreground py-3">
                                                {patient.phone ? (
                                                    <span className="flex items-center gap-1.5">
                                                        <IconPhone size={14} className="text-muted-foreground/60" />
                                                        <span>{patient.phone}</span>
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground/40">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground max-w-[150px] truncate">
                                                {patient.address ? (
                                                    <span className="flex items-center gap-1.5">
                                                        <IconMapPin size={14} className="text-muted-foreground/60 shrink-0" />
                                                        <span className="truncate">{patient.address}</span>
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground/40">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground max-w-[200px] truncate">
                                                {patient.notes ? (
                                                    <span className="flex items-center gap-1.5">
                                                        <IconNotes size={14} className="text-muted-foreground/60 shrink-0" />
                                                        <span className="truncate">{patient.notes}</span>
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground/40">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="pr-6 text-right actions-cell" onClick={(e) => e.stopPropagation()}>
                                                <PatientActions patient={patient} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Patient Detail & Tests Slide Drawer (Sheet) */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetContent className="w-full sm:max-w-[580px] overflow-y-auto p-6 bg-card border-l border-border shadow-soft flex flex-col gap-6">
                    {selectedPatient && (
                        <>
                            <SheetHeader className="pb-4 border-b border-border/80">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                                        <IconStethoscope size={24} />
                                    </div>
                                    <div>
                                        <SheetTitle className="text-xl font-bold text-primary-700">
                                            {selectedPatient.fullName || "Patient sans nom"}
                                        </SheetTitle>
                                        <SheetDescription className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 mt-0.5">
                                            <span>ID Externe : <strong className="text-foreground">{selectedPatient.externalPatientId}</strong></span>
                                            <span>•</span>
                                            <span>Âge : <strong className="text-foreground">{selectedPatient.age} ans</strong></span>
                                        </SheetDescription>
                                    </div>
                                </div>
                            </SheetHeader>

                            {/* Patient Quick Info Card */}
                            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl border border-border/60 bg-primary/5/30 text-xs">
                                <div>
                                    <span className="text-muted-foreground block font-semibold mb-0.5">Sexe</span>
                                    <span className="font-semibold text-foreground">
                                        {selectedPatient.sex === "M" ? "Masculin" : "Féminin"}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground block font-semibold mb-0.5">Téléphone</span>
                                    <span className="font-semibold text-foreground">{selectedPatient.phone || "—"}</span>
                                </div>
                                <div className="col-span-2">
                                    <span className="text-muted-foreground block font-semibold mb-0.5">Adresse</span>
                                    <span className="font-semibold text-foreground">{selectedPatient.address || "—"}</span>
                                </div>
                                {selectedPatient.notes && (
                                    <div className="col-span-2 pt-1.5 border-t border-border/40">
                                        <span className="text-muted-foreground block font-semibold mb-0.5">Notes Médicales</span>
                                        <p className="font-medium text-foreground leading-relaxed italic bg-card/60 p-2 rounded-lg border border-border/40">
                                            {selectedPatient.notes}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Tests Section */}
                            <div className="flex flex-col flex-1 gap-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-md font-bold tracking-tight text-foreground flex items-center gap-2">
                                        <IconFlask size={18} className="text-primary" />
                                        <span>Résultats d'analyses ({results.length})</span>
                                    </h3>
                                    <Button 
                                        size="sm" 
                                        onClick={handleOpenAddDialog}
                                        className="h-8 flex items-center gap-1.5 text-xs bg-primary hover:bg-primary-700 text-primary-foreground shadow-soft cursor-pointer"
                                    >
                                        <IconPlus size={14} />
                                        <span>Nouveau Test</span>
                                    </Button>
                                </div>

                                {/* Loading results spinner */}
                                {loadingResults ? (
                                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                                        <IconLoader2 className="w-8 h-8 animate-spin text-primary" />
                                        <span className="text-sm font-semibold">Chargement des analyses...</span>
                                    </div>
                                ) : results.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded-xl bg-muted/20">
                                        <IconFlask size={32} className="text-muted-foreground/50 mb-2" />
                                        <h4 className="text-sm font-bold">Aucun test enregistré</h4>
                                        <p className="text-xs text-muted-foreground max-w-xs mt-1 px-4 leading-relaxed">
                                            Aucun résultat d'analyse n'a encore été associé à ce patient. Cliquez sur "Nouveau Test" pour en ajouter un.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
                                        {results.map((test) => (
                                            <div 
                                                key={test.id} 
                                                className={`p-3.5 rounded-xl border transition-all duration-200 flex items-start justify-between gap-4 shadow-sm bg-card hover:shadow-soft hover:border-primary/30 ${
                                                    test.isAberrant 
                                                        ? "border-amber-200 bg-amber-50/20 hover:border-amber-400" 
                                                        : "border-border"
                                                }`}
                                            >
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-sm text-foreground">{test.testName}</span>
                                                        {test.isAberrant && (
                                                            <Badge variant="outline" className="text-[10px] font-bold h-4 px-1 bg-amber-100 border-amber-300 text-amber-800 hover:bg-amber-100/90 gap-0.5">
                                                                <IconAlertTriangle size={10} className="shrink-0" />
                                                                <span>Aberrant</span>
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="flex items-baseline gap-1 mt-0.5">
                                                        <span className="text-lg font-extrabold text-primary-800 tracking-tight">
                                                            {test.resultValue?.toString()}
                                                        </span>
                                                    </div>

                                                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-[11px] text-muted-foreground font-medium">
                                                        <span className="flex items-center gap-1">
                                                            <IconCalendar size={12} className="opacity-60" />
                                                            <span>{formatDateFrench(test.resultDate)}</span>
                                                        </span>
                                                        {(test.service || test.pole) && (
                                                            <span className="flex items-center gap-1">
                                                                <IconFlask size={12} className="opacity-60" />
                                                                <span>{test.service || test.pole}</span>
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Mini CRUD actions */}
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleOpenEditDialog(test)}
                                                        className="w-8 h-8 rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer"
                                                        title="Modifier le test"
                                                    >
                                                        <IconPencil size={14} />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleOpenDeleteDialog(test)}
                                                        className="w-8 h-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                                                        title="Supprimer le test"
                                                    >
                                                        <IconTrash size={14} />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>

            {/* 1. Add Test Dialog Modal */}
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle>Ajouter un résultat d'analyse</DialogTitle>
                        <DialogDescription>
                            Saisissez les résultats du nouveau test clinique pour le patient.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddSubmit} className="space-y-4 py-1.5">
                        <div className="space-y-1.5">
                            <Label htmlFor="add-testName">Nom du Test *</Label>
                            <Input
                                id="add-testName"
                                placeholder="Ex: Glycémie à jeun, HbA1c, Cholestérol..."
                                value={testFormData.testName}
                                onChange={(e) => setTestFormData({ ...testFormData, testName: e.target.value })}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="add-resultValue">Valeur du Résultat *</Label>
                                <Input
                                    id="add-resultValue"
                                    type="number"
                                    step="any"
                                    placeholder="Ex: 1.25"
                                    value={testFormData.resultValue}
                                    onChange={(e) => setTestFormData({ ...testFormData, resultValue: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="add-resultDate">Date du Prélèvement *</Label>
                                <Input
                                    id="add-resultDate"
                                    type="date"
                                    value={testFormData.resultDate}
                                    onChange={(e) => setTestFormData({ ...testFormData, resultDate: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="add-service">Service</Label>
                                <Input
                                    id="add-service"
                                    placeholder="Ex: Biochimie"
                                    value={testFormData.service}
                                    onChange={(e) => setTestFormData({ ...testFormData, service: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="add-pole">Pôle</Label>
                                <Input
                                    id="add-pole"
                                    placeholder="Ex: Laboratoire"
                                    value={testFormData.pole}
                                    onChange={(e) => setTestFormData({ ...testFormData, pole: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="flex items-center space-x-2.5 pt-2">
                            <Checkbox 
                                id="add-isAberrant" 
                                checked={testFormData.isAberrant} 
                                onCheckedChange={(checked) => setTestFormData({ ...testFormData, isAberrant: !!checked })}
                            />
                            <Label htmlFor="add-isAberrant" className="text-sm font-semibold text-foreground/80 cursor-pointer">
                                Signaler comme résultat aberrant / atypique
                            </Label>
                        </div>

                        <DialogFooter className="pt-4 gap-2">
                            <Button type="button" variant="outline" onClick={() => setAddDialogOpen(false)} disabled={loadingAction}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={loadingAction} className="bg-primary hover:bg-primary-700 active:bg-primary-800 transition-all duration-200 cursor-pointer">
                                {loadingAction ? "Ajout..." : "Enregistrer le test"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* 2. Edit Test Dialog Modal */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle>Modifier le résultat d'analyse</DialogTitle>
                        <DialogDescription>
                            Modifiez les informations ci-dessous pour mettre à jour la fiche d'analyse médicale.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditSubmit} className="space-y-4 py-1.5">
                        <div className="space-y-1.5">
                            <Label htmlFor="edit-testName">Nom du Test *</Label>
                            <Input
                                id="edit-testName"
                                placeholder="Ex: Glycémie à jeun..."
                                value={testFormData.testName}
                                onChange={(e) => setTestFormData({ ...testFormData, testName: e.target.value })}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="edit-resultValue">Valeur du Résultat *</Label>
                                <Input
                                    id="edit-resultValue"
                                    type="number"
                                    step="any"
                                    placeholder="Ex: 1.25"
                                    value={testFormData.resultValue}
                                    onChange={(e) => setTestFormData({ ...testFormData, resultValue: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="edit-resultDate">Date du Prélèvement *</Label>
                                <Input
                                    id="edit-resultDate"
                                    type="date"
                                    value={testFormData.resultDate}
                                    onChange={(e) => setTestFormData({ ...testFormData, resultDate: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="edit-service">Service</Label>
                                <Input
                                    id="edit-service"
                                    placeholder="Ex: Biochimie"
                                    value={testFormData.service}
                                    onChange={(e) => setTestFormData({ ...testFormData, service: e.target.value })}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="edit-pole">Pôle</Label>
                                <Input
                                    id="edit-pole"
                                    placeholder="Ex: Laboratoire"
                                    value={testFormData.pole}
                                    onChange={(e) => setTestFormData({ ...testFormData, pole: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="flex items-center space-x-2.5 pt-2">
                            <Checkbox 
                                id="edit-isAberrant" 
                                checked={testFormData.isAberrant} 
                                onCheckedChange={(checked) => setTestFormData({ ...testFormData, isAberrant: !!checked })}
                            />
                            <Label htmlFor="edit-isAberrant" className="text-sm font-semibold text-foreground/80 cursor-pointer">
                                Signaler comme résultat aberrant / atypique
                            </Label>
                        </div>

                        <DialogFooter className="pt-4 gap-2">
                            <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)} disabled={loadingAction}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={loadingAction} className="bg-primary hover:bg-primary-700 active:bg-primary-800 transition-all duration-200 cursor-pointer">
                                {loadingAction ? "Enregistrement..." : "Enregistrer les modifications"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* 3. Delete Test Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[380px]">
                    <DialogHeader>
                        <DialogTitle className="text-destructive flex items-center gap-2">
                            <IconTrash size={20} />
                            <span>Confirmer la suppression</span>
                        </DialogTitle>
                        <DialogDescription className="pt-2 text-sm leading-relaxed text-muted-foreground">
                            Êtes-vous sûr de vouloir supprimer ce test ?
                            <br />
                            <span className="font-semibold text-foreground mt-2 block bg-muted p-2 rounded-lg text-xs leading-normal">
                                Test : {selectedTest?.testName}
                                <br />
                                Valeur : {selectedTest?.resultValue?.toString()}
                                <br />
                                Date : {selectedTest ? formatDateFrench(selectedTest.resultDate) : ""}
                            </span>
                            <span className="text-destructive font-medium text-xs mt-3 block bg-destructive/5 border border-destructive/10 p-2.5 rounded-lg">
                                Attention : Cette suppression est définitive et ne pourra pas être annulée.
                            </span>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="pt-4 gap-2">
                        <Button type="button" variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={loadingAction}>
                            Annuler
                        </Button>
                        <Button type="button" variant="destructive" onClick={handleDeleteAction} disabled={loadingAction}>
                            {loadingAction ? "Suppression..." : "Oui, supprimer"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
