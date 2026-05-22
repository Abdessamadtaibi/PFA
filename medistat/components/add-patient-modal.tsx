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
    DialogTrigger,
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

export function AddPatientModal({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const [mounted, setMounted] = useState(false)
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        externalPatientId: "",
        fullName: "",
        sex: "M" as "M" | "F",
        age: "",
        phone: "",
        address: "",
        notes: "",
    })

    useEffect(() => {
        setMounted(true)
    }, [])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSelectChange = (value: "M" | "F") => {
        setFormData((prev) => ({ ...prev, sex: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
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
            const res = await fetch("/api/patients", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    externalPatientId: formData.externalPatientId,
                    fullName: formData.fullName || undefined,
                    sex: formData.sex,
                    age: ageNum,
                    phone: formData.phone || undefined,
                    address: formData.address || undefined,
                    notes: formData.notes || undefined,
                }),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.message || "Une erreur est survenue lors de la création du patient.")
            }

            toast.success("Patient ajouté avec succès !")
            setOpen(false) // Ferme le modal après succès

            // Réinitialise le formulaire
            setFormData({
                externalPatientId: "",
                fullName: "",
                sex: "M",
                age: "",
                phone: "",
                address: "",
                notes: "",
            })

            // Rafraîchit les données de la page courante sans perte d'état client
            router.refresh()
        } catch (error: any) {
            toast.error(error.message || "Erreur lors de l'ajout du patient.")
        } finally {
            setLoading(false)
        }
    }

    if (!mounted) {
        return <>{children}</>
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px]">
                <DialogHeader>
                    <DialogTitle>Ajouter un nouveau patient</DialogTitle>
                    <DialogDescription>
                        Remplissez le formulaire ci-dessous pour enregistrer un nouveau patient dans votre base de données.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-2">
                    <div className="space-y-1.5">
                        <Label htmlFor="externalPatientId">Identifiant Externe *</Label>
                        <Input
                            id="externalPatientId"
                            name="externalPatientId"
                            placeholder="Ex: U124355"
                            value={formData.externalPatientId}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    
                    <div className="space-y-1.5">
                        <Label htmlFor="fullName">Nom Complet</Label>
                        <Input
                            id="fullName"
                            name="fullName"
                            placeholder="Nom et prénom du patient"
                            value={formData.fullName}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="sex">Sexe *</Label>
                            <Select value={formData.sex} onValueChange={handleSelectChange}>
                                <SelectTrigger id="sex">
                                    <SelectValue placeholder="Choisir" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="M">Masculin</SelectItem>
                                    <SelectItem value="F">Féminin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        
                        <div className="space-y-1.5">
                            <Label htmlFor="age">Âge *</Label>
                            <Input
                                id="age"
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
                        <Label htmlFor="phone">Téléphone</Label>
                        <Input
                            id="phone"
                            name="phone"
                            placeholder="Numéro de téléphone"
                            value={formData.phone}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="address">Adresse</Label>
                        <Input
                            id="address"
                            name="address"
                            placeholder="Adresse résidentielle"
                            value={formData.address}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="notes">Notes Médicales</Label>
                        <textarea
                            id="notes"
                            name="notes"
                            placeholder="Observations ou antécédents médicaux..."
                            value={formData.notes}
                            onChange={handleChange}
                            className="min-h-[80px] w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-hidden transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 md:text-sm dark:bg-input/30"
                        />
                    </div>

                    <DialogFooter className="pt-4 gap-2">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                            Annuler
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary-700 active:bg-primary-800 transition-all duration-200 cursor-pointer">
                            {loading ? "Enregistrement..." : "Ajouter le patient"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}