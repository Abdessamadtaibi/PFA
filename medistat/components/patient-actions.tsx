"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { IconPencil, IconTrash } from "@tabler/icons-react"

interface Patient {
    id: string
    externalPatientId: string
    fullName: string | null
    sex: "M" | "F"
    age: number
    phone: string | null
    address: string | null
    notes: string | null
}

export function PatientActions({ patient }: { patient: Patient }) {
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [editOpen, setEditOpen] = useState(false)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const [formData, setFormData] = useState({
        externalPatientId: patient.externalPatientId || "",
        fullName: patient.fullName || "",
        sex: patient.sex || "M",
        age: patient.age?.toString() || "",
        phone: patient.phone || "",
        address: patient.address || "",
        notes: patient.notes || "",
    })

    useEffect(() => {
        setMounted(true)
    }, [])

    // Update form when patient prop changes
    useEffect(() => {
        setFormData({
            externalPatientId: patient.externalPatientId || "",
            fullName: patient.fullName || "",
            sex: patient.sex || "M",
            age: patient.age?.toString() || "",
            phone: patient.phone || "",
            address: patient.address || "",
            notes: patient.notes || "",
        })
    }, [patient])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSelectChange = (value: "M" | "F") => {
        setFormData((prev) => ({ ...prev, sex: value }))
    }

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.externalPatientId.trim()) {
            toast.error("L'identifiant du patient est requis.")
            return
        }

        const ageNum = parseInt(formData.age, 10)
        if (isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
            toast.error("Veuillez saisir un âge valide (entre 0 et 120).")
            return
        }

        setLoading(true)

        try {
            const res = await fetch(`/api/patients/${patient.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    externalPatientId: formData.externalPatientId,
                    fullName: formData.fullName || null,
                    sex: formData.sex,
                    age: ageNum,
                    phone: formData.phone || null,
                    address: formData.address || null,
                    notes: formData.notes || null,
                }),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.message || "Une erreur est survenue lors de la modification du patient.")
            }

            toast.success("Patient mis à jour avec succès !")
            setEditOpen(false)
            router.refresh()
        } catch (error: any) {
            toast.error(error.message || "Erreur lors de la modification.")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async () => {
        setLoading(true)

        try {
            const res = await fetch(`/api/patients/${patient.id}`, {
                method: "DELETE",
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.message || "Une erreur est survenue lors de la suppression du patient.")
            }

            toast.success("Patient supprimé avec succès !")
            setDeleteOpen(false)
            router.refresh()
        } catch (error: any) {
            toast.error(error.message || "Erreur lors de la suppression.")
        } finally {
            setLoading(false)
        }
    }

    if (!mounted) {
        return null
    }

    return (
        <div className="flex items-center justify-end gap-1.5">
            {/* Edit Button */}
            <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setEditOpen(true)}
                className="text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all duration-200 cursor-pointer"
                title="Modifier le patient"
            >
                <IconPencil size={15} />
            </Button>

            {/* Delete Button */}
            <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setDeleteOpen(true)}
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 cursor-pointer"
                title="Supprimer le patient"
            >
                <IconTrash size={15} />
            </Button>

            {/* Edit Modal */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader>
                        <DialogTitle>Modifier le patient</DialogTitle>
                        <DialogDescription>
                            Modifiez les informations ci-dessous et enregistrez pour mettre à jour la fiche du patient.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditSubmit} className="space-y-4 py-2">
                        <div className="space-y-1.5">
                            <Label htmlFor={`edit-externalPatientId-${patient.id}`}>Identifiant Externe *</Label>
                            <Input
                                id={`edit-externalPatientId-${patient.id}`}
                                name="externalPatientId"
                                placeholder="Ex: U124355"
                                value={formData.externalPatientId}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        
                        <div className="space-y-1.5">
                            <Label htmlFor={`edit-fullName-${patient.id}`}>Nom Complet</Label>
                            <Input
                                id={`edit-fullName-${patient.id}`}
                                name="fullName"
                                placeholder="Nom et prénom du patient"
                                value={formData.fullName}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor={`edit-sex-${patient.id}`}>Sexe *</Label>
                                <Select value={formData.sex} onValueChange={handleSelectChange}>
                                    <SelectTrigger id={`edit-sex-${patient.id}`}>
                                        <SelectValue placeholder="Choisir" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="M">Masculin</SelectItem>
                                        <SelectItem value="F">Féminin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div className="space-y-1.5">
                                <Label htmlFor={`edit-age-${patient.id}`}>Âge *</Label>
                                <Input
                                    id={`edit-age-${patient.id}`}
                                    name="age"
                                    type="number"
                                    placeholder="Âge"
                                    min="0"
                                    max="120"
                                    value={formData.age}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor={`edit-phone-${patient.id}`}>Téléphone</Label>
                            <Input
                                id={`edit-phone-${patient.id}`}
                                name="phone"
                                placeholder="Numéro de téléphone"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor={`edit-address-${patient.id}`}>Adresse</Label>
                            <Input
                                id={`edit-address-${patient.id}`}
                                name="address"
                                placeholder="Adresse résidentielle"
                                value={formData.address}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor={`edit-notes-${patient.id}`}>Notes Médicales</Label>
                            <textarea
                                id={`edit-notes-${patient.id}`}
                                name="notes"
                                placeholder="Observations ou antécédents médicaux..."
                                value={formData.notes}
                                onChange={handleChange}
                                className="min-h-[80px] w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-hidden transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm dark:bg-input/30"
                            />
                        </div>

                        <DialogFooter className="pt-4 gap-2">
                            <Button type="button" variant="outline" onClick={() => setEditOpen(false)} disabled={loading}>
                                Annuler
                            </Button>
                            <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary-700 active:bg-primary-800 transition-all duration-200 cursor-pointer">
                                {loading ? "Enregistrement..." : "Enregistrer les modifications"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Modal */}
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle className="text-destructive flex items-center gap-2">
                            <IconTrash size={20} />
                            <span>Confirmer la suppression</span>
                        </DialogTitle>
                        <DialogDescription className="pt-2 text-sm text-muted-foreground leading-relaxed">
                            Êtes-vous sûr de vouloir supprimer le patient <strong className="text-foreground">{patient.fullName || patient.externalPatientId}</strong> ?
                            <br />
                            <span className="text-destructive font-medium text-xs mt-3 block bg-destructive/5 border border-destructive/10 p-2.5 rounded-lg">
                                Attention : Cette action est irréversible et supprimera également tous les résultats d'analyses associés à ce patient.
                            </span>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="pt-4 gap-2">
                        <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)} disabled={loading}>
                            Annuler
                        </Button>
                        <Button type="button" variant="destructive" onClick={handleDelete} disabled={loading}>
                            {loading ? "Suppression..." : "Oui, supprimer"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
