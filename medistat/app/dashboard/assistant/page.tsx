"use client"

import React, { useState, useRef, useEffect } from "react"
import { 
    IconFileAi, 
    IconSend, 
    IconTrash, 
    IconSparkles, 
    IconBrain, 
    IconUser,
    IconArrowRight,
    IconMicrophone,
    IconLoader2,
    IconAlertCircle
} from "@tabler/icons-react"
import { toast } from "sonner"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface Message {
    role: "user" | "assistant"
    content: string
}

// -------------------------------------------------------------
// Markdown Renderer Utility for Clean, Beautiful UI Text
// -------------------------------------------------------------
function FormattedMessage({ text }: { text: string }) {
    // Sanitizes and cleans up common LaTeX/Math characters that aren't natively rendered
    const sanitizedText = text
        .replace(/\$\$(.*?)\$\$/g, "$1")
        .replace(/\$(.*?)\$/g, "$1")
        .replace(/\\ge\s*/g, "≥ ")
        .replace(/\\le\s*/g, "≤ ")
        .replace(/\\mathbf\s*\{(.*?)\}/g, "**$1**")
        .replace(/\\text\s*\{(.*?)\}/g, "$1")
        .replace(/\\mathrm\s*\{(.*?)\}/g, "$1")
        .replace(/\\left\(/g, "(")
        .replace(/\\right\)/g, ")")

    const lines = sanitizedText.split("\n")
    return (
        <div className="space-y-2 text-sm leading-relaxed text-foreground/90">
            {lines.map((line, index) => {
                const trimmed = line.trim()
                
                // Bullet points
                if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                    const content = trimmed.substring(2)
                    return (
                        <ul key={index} className="list-disc pl-5 my-1 space-y-1 text-foreground/80">
                            <li>{renderInlineStyles(content)}</li>
                        </ul>
                    )
                }

                // Numbered lists
                if (/^\d+\.\s/.test(trimmed)) {
                    const content = trimmed.replace(/^\d+\.\s/, "")
                    return (
                        <ol key={index} className="list-decimal pl-5 my-1 space-y-1 text-foreground/80">
                            <li>{renderInlineStyles(content)}</li>
                        </ol>
                    )
                }

                // Headings
                if (trimmed.startsWith("### ")) {
                    return (
                        <h4 key={index} className="text-sm font-bold text-primary-700 mt-3 mb-1">
                            {renderInlineStyles(trimmed.substring(4))}
                        </h4>
                    )
                }
                if (trimmed.startsWith("## ")) {
                    return (
                        <h3 key={index} className="text-md font-extrabold text-primary-700 mt-4 mb-2">
                            {renderInlineStyles(trimmed.substring(3))}
                        </h3>
                    )
                }
                if (trimmed.startsWith("# ")) {
                    return (
                        <h2 key={index} className="text-lg font-black text-primary-800 mt-5 mb-2">
                            {renderInlineStyles(trimmed.substring(2))}
                        </h2>
                    )
                }

                // Empty lines
                if (trimmed === "") {
                    return <div key={index} className="h-1.5" />
                }

                // Blockquote
                if (trimmed.startsWith("> ")) {
                    return (
                        <blockquote key={index} className="border-l-4 border-primary/30 pl-3 italic text-muted-foreground my-2 bg-primary/5 py-1 rounded-r">
                            {renderInlineStyles(trimmed.substring(2))}
                        </blockquote>
                    )
                }

                // Normal Paragraph
                return (
                    <p key={index} className="text-foreground/90">
                        {renderInlineStyles(line)}
                    </p>
                )
            })}
        </div>
    )
}

function renderInlineStyles(text: string) {
    const parts = []
    let currentIdx = 0
    const regex = /(\*\*.*?\*\*|`.*?`)/g
    let match
    
    while ((match = regex.exec(text)) !== null) {
        const matchStr = match[0]
        const matchIdx = match.index
        
        if (matchIdx > currentIdx) {
            parts.push(text.substring(currentIdx, matchIdx))
        }
        
        if (matchStr.startsWith("**") && matchStr.endsWith("**")) {
            parts.push(
                <strong key={matchIdx} className="font-extrabold text-primary-900">
                    {matchStr.substring(2, matchStr.length - 2)}
                </strong>
            )
        } else if (matchStr.startsWith("`") && matchStr.endsWith("`")) {
            parts.push(
                <code key={matchIdx} className="bg-muted px-1.5 py-0.5 rounded font-mono text-xs text-rose-600 border border-border/80">
                    {matchStr.substring(1, matchStr.length - 1)}
                </code>
            )
        }
        
        currentIdx = regex.lastIndex
    }
    
    if (currentIdx < text.length) {
        parts.push(text.substring(currentIdx))
    }
    
    return parts.length > 0 ? parts : text
}

// -------------------------------------------------------------
// AI Assistant Dashboard Page Component
// -------------------------------------------------------------
export default function AIAssistantPage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content: "Bonjour Docteur. Je suis **MediStat AI**, votre assistant clinique intelligent spécialisé. Comment puis-je vous guider aujourd'hui ?\n\nVous pouvez me demander :\n- D'**interpréter** des constantes biologiques complexes.\n- De **rédiger** des projets de courriers d'orientation ou de comptes-rendus.\n- De **synthétiser** ou d'analyser des risques en fonction de dossiers d'analyses."
        }
    ])
    const [inputValue, setInputValue] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)

    const chatEndRef = useRef<HTMLDivElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const [patients, setPatients] = useState<any[]>([])
    const [selectedPatientId, setSelectedPatientId] = useState<string>("")
    const [selectedPatientData, setSelectedPatientData] = useState<any>(null)

    // Load doctor's patients list on component mount
    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await fetch("/api/patients")
                const result = await response.json()
                if (result.success) {
                    setPatients(result.data)
                }
            } catch (err) {
                console.error("Failed to load patients list:", err)
            }
        }
        fetchPatients()
    }, [])

    // Fetch complete patient file when a patient is selected
    const handlePatientChange = async (patientId: string) => {
        setSelectedPatientId(patientId)
        if (!patientId) {
            setSelectedPatientData(null)
            return
        }
        try {
            const response = await fetch(`/api/patients/${patientId}`)
            const result = await response.json()
            if (result.success) {
                setSelectedPatientData(result.data)
                toast.success(`Patient chargé : ${result.data.fullName}`)
            }
        } catch (err) {
            console.error("Failed to load patient details:", err)
            toast.error("Erreur de chargement des données du patient")
        }
    }

    // Suggestion Cards configuration
    const suggestions = [
        {
            title: "Interpréter des transaminases",
            description: "Analyse d'une hausse modérée ASAT/ALAT",
            prompt: "Aide-moi à interpréter une augmentation modérée et isolée des transaminases (ASAT/ALAT) chez un patient asymptomatique. Quelles sont les hypothèses et examens complémentaires ?"
        },
        {
            title: "Rédiger un compte-rendu",
            description: "Modèle pour hypercholestérolémie",
            prompt: "Rédige un modèle type de compte-rendu pour un bilan lipidique présentant une hypercholestérolémie modérée avec des recommandations diététiques claires."
        },
        {
            title: "Expliquer Glycémie vs HbA1c",
            description: "Pédagogie pour patient diabétique",
            prompt: "Rédige une explication simple, rassurante et imagée de la différence entre la glycémie à jeun et l'hémoglobine glyquée (HbA1c) à destination d'un patient diabétique."
        },
        {
            title: "Rapport sur cas aberrants",
            description: "Identifier les anomalies de labo",
            prompt: "Quelles sont les causes courantes de cas biologiques aberrants (ex: hémolyse, contamination) lors de prélèvements et comment les cliniciens peuvent les identifier rapidement ?"
        }
    ]

    // Scroll to bottom of chat automatically when messages update or loading state changes
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages, isLoading])

    // Adjust textarea height dynamically to content
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto"
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
        }
    }, [inputValue])

    const handleSend = async (textToSend: string) => {
        if (!textToSend.trim() || isLoading) return

        const userMessage: Message = { role: "user", content: textToSend }
        const newMessages = [...messages, userMessage]
        
        setMessages(newMessages)
        setInputValue("")
        setIsLoading(true)
        setErrorMsg(null)

        try {
            const response = await fetch("/api/assistant/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    messages: newMessages,
                    patientContext: selectedPatientData ? {
                        id: selectedPatientData.id,
                        externalPatientId: selectedPatientData.externalPatientId,
                        sex: selectedPatientData.sex,
                        age: selectedPatientData.age,
                        analysisResults: selectedPatientData.analysisResults
                    } : null
                })
            })

            const result = await response.json()

            if (!response.ok || !result.success) {
                const errorText = result.message || "Une erreur est survenue lors de l'appel de l'assistant."
                setErrorMsg(errorText)
                toast.error("Erreur de connexion avec l'IA")
                
                // Add system failure message to chat log
                setMessages(prev => [
                    ...prev, 
                    { 
                        role: "assistant", 
                        content: `⚠️ **Erreur** : ${errorText}` 
                    }
                ])
            } else {
                setMessages(prev => [
                    ...prev,
                    { role: "assistant", content: result.data.text }
                ])
            }
        } catch (error) {
            console.error("Failed to query assistant:", error)
            const genericError = "Impossible de contacter l'assistant. Veuillez vérifier votre connexion réseau et vos configurations d'environnement."
            setErrorMsg(genericError)
            toast.error("Erreur réseau")
            setMessages(prev => [
                ...prev,
                { role: "assistant", content: `⚠️ **Erreur Réseau** : ${genericError}` }
            ])
        } finally {
            setIsLoading(false)
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        handleSend(inputValue)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSend(inputValue)
        }
    }

    const handleClearChat = () => {
        setMessages([
            {
                role: "assistant",
                content: "Historique réinitialisé. Comment puis-je vous assister pour vos analyses cliniques ou rédactions ?"
            }
        ])
        setErrorMsg(null)
        toast.success("Historique effacé")
    }

    const selectSuggestion = (promptText: string) => {
        setInputValue(promptText)
        textareaRef.current?.focus()
    }

    return (
        <div className="flex flex-col gap-6 p-4 lg:p-6 pb-12">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border/60 pb-5">
                <div className="space-y-1">
                    <h1 className="text-md font-extrabold tracking-tight text-foreground flex items-center gap-2" style={{ fontSize: "1.5rem" }}>
                        <IconFileAi className="w-6 h-6 text-primary-700" />
                        Assistant IA Clinique
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Discutez avec MediStat AI pour interpréter des examens, rédiger des synthèses cliniques et analyser des rapports.
                    </p>
                </div>
                
                <Button 
                    variant="outline" 
                    onClick={handleClearChat}
                    className="w-full sm:w-auto flex items-center gap-2 border-rose-200 text-rose-700 bg-rose-50/50 hover:bg-rose-100 hover:text-rose-800 transition-all duration-200 text-xs font-semibold py-1.5 h-9 rounded-xl shadow-soft cursor-pointer"
                >
                    <IconTrash size={15} />
                    <span>Réinitialiser la discussion</span>
                </Button>
            </div>

            {/* Main Interactive Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Panel: Patient Selection & Common Clinician Prompt Shortcuts */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    {/* Patient Context Selector */}
                    <Card className="border border-border shadow-soft bg-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-bold text-primary-700 flex items-center gap-1.5">
                                <IconUser size={16} className="text-primary-600" />
                                Sélectionner un Patient (Optionnel)
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Transmettez automatiquement le dossier et les constantes du patient sélectionné pour une assistance sur-mesure.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 p-4 pt-0">
                            <div className="relative">
                                <select
                                    value={selectedPatientId}
                                    onChange={(e) => handlePatientChange(e.target.value)}
                                    className="w-full text-xs p-2.5 rounded-xl border border-border bg-card hover:bg-primary/5 hover:border-primary/30 transition-all duration-200 shadow-sm cursor-pointer outline-none focus:ring-1 focus:ring-primary/30"
                                >
                                    <option value="">-- Aucun patient sélectionné --</option>
                                    {patients.map((pat) => (
                                        <option key={pat.id} value={pat.id}>
                                            {pat.fullName} ({pat.sex === "M" ? "H" : "F"}, {pat.age} ans)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {selectedPatientData && (
                                <div className="p-3 rounded-xl border border-primary/10 bg-primary/5 space-y-2 text-xs animate-in fade-in duration-200">
                                    <div className="flex justify-between font-bold text-primary-800">
                                        <span>{selectedPatientData.fullName}</span>
                                        <span>{selectedPatientData.age} ans ({selectedPatientData.sex})</span>
                                    </div>
                                    {selectedPatientData.notes && (
                                        <p className="text-muted-foreground italic text-[11px] line-clamp-2">
                                            Note: {selectedPatientData.notes}
                                        </p>
                                    )}
                                    <div className="flex items-center justify-between text-[10px] text-primary-700 font-semibold pt-1 border-t border-primary/10">
                                        <span>Analyses :</span>
                                        <span className="bg-primary/10 px-1.5 py-0.5 rounded-full">
                                            {selectedPatientData.analysisResults?.length || 0} résultats
                                        </span>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border border-border shadow-soft bg-gradient-to-tr from-primary/5 to-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-bold text-primary-700 flex items-center gap-1.5">
                                <IconSparkles size={16} className="text-primary-600 animate-pulse" />
                                Raccourcis Cliniques
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Cliquez sur une option ci-dessous pour préremplir votre zone de saisie.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2.5 p-3 pt-0">
                            {suggestions.map((sug, i) => (
                                <button
                                    key={i}
                                    onClick={() => selectSuggestion(sug.prompt)}
                                    className="w-full text-left p-3 rounded-xl border border-border/80 bg-card hover:bg-primary/5 hover:border-primary/30 transition-all duration-200 group flex items-start justify-between gap-3 shadow-sm cursor-pointer"
                                >
                                    <div className="space-y-0.5">
                                        <h4 className="text-xs font-bold text-foreground group-hover:text-primary-700 transition-colors">
                                            {sug.title}
                                        </h4>
                                        <p className="text-[11px] text-muted-foreground">
                                            {sug.description}
                                        </p>
                                    </div>
                                    <IconArrowRight size={14} className="text-muted-foreground group-hover:text-primary-700 transition-all shrink-0 mt-0.5 group-hover:translate-x-0.5" />
                                </button>
                            ))}
                        </CardContent>
                    </Card>


                </div>

                {/* Right Panel: Chat Widget */}
                <div className="lg:col-span-8 flex flex-col">
                    <Card className="border border-border shadow-soft flex flex-col bg-gradient-to-b from-primary/5 to-card h-[720px] rounded-2xl overflow-hidden">
                        
                        {/* Chat Header Widget */}
                        <div className="px-5 py-4 border-b border-border/80 flex items-center justify-between bg-card/60 backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary/10 text-primary-700 rounded-xl relative">
                                    <IconBrain size={20} className="animate-pulse" />
                                    <span className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-card" />
                                </div>
                                <div className="space-y-0.5">
                                    <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                                        MediStat AI
                                    </h3>
                                    <span className="text-[10px] text-emerald-600 font-semibold tracking-wider uppercase flex items-center gap-1">
                                        Assistant en ligne
                                    </span>
                                </div>
                            </div>
                            <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border/60">
                                Gemini 3.5 Flash
                            </span>
                        </div>

                        {/* Active Patient Context Banner */}
                        {selectedPatientData && (
                            <div className="px-5 py-2 border-b border-border/60 bg-primary/5 text-xs text-primary-800 flex items-center justify-between animate-in fade-in duration-200">
                                <div className="flex items-center gap-1.5 font-semibold">
                                    <IconUser size={13} className="text-primary-700 shrink-0" />
                                    <span>Contexte Patient Actif : <strong className="text-foreground">{selectedPatientData.fullName}</strong> ({selectedPatientData.age} ans, {selectedPatientData.sex})</span>
                                </div>
                                <button 
                                    onClick={() => handlePatientChange("")} 
                                    type="button"
                                    className="text-[10px] hover:underline text-rose-600 font-semibold cursor-pointer shrink-0"
                                >
                                    Désactiver
                                </button>
                            </div>
                        )}

                        {/* Chat Messages Body */}
                        <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 bg-muted/10">
                            {messages.map((msg, i) => {
                                const isAI = msg.role === "assistant"
                                return (
                                    <div 
                                        key={i} 
                                        className={`flex gap-3 max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-200 ${isAI ? "mr-auto" : "ml-auto flex-row-reverse"}`}
                                    >
                                        {/* Avatar bubble */}
                                        <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-semibold shadow-sm border ${
                                            isAI 
                                                ? "bg-gradient-to-tr from-primary to-primary-700 text-white border-primary/20" 
                                                : "bg-card text-primary border-primary/10"
                                        }`}>
                                            {isAI ? <IconBrain size={15} /> : <IconUser size={15} />}
                                        </div>

                                        {/* Message Bubble Card */}
                                        <div className={`p-4 rounded-2xl shadow-soft ${
                                            isAI 
                                                ? "bg-card border border-border/60 text-foreground rounded-tl-none" 
                                                : "bg-primary text-primary-foreground rounded-tr-none"
                                        }`}>
                                            {isAI ? (
                                                <FormattedMessage text={msg.content} />
                                            ) : (
                                                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}

                            {/* Thinking State Bouncing Loader */}
                            {isLoading && (
                                <div className="flex gap-3 max-w-[80%] mr-auto animate-pulse">
                                    <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-gradient-to-tr from-primary to-primary-700 text-white shadow-sm border border-primary/20">
                                        <IconBrain size={15} className="animate-spin" />
                                    </div>
                                    <div className="bg-card border border-border/60 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
                                            <IconLoader2 size={13} className="animate-spin text-primary" />
                                            MediStat AI prépare sa réponse...
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Scroll Ref Anchor */}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Interactive Input Form */}
                        <form onSubmit={handleSubmit} className="p-4 border-t border-border/80 bg-card/60 backdrop-blur-md flex flex-col gap-3">
                            {errorMsg && (
                                <div className="text-[11px] text-rose-600 bg-rose-50 border border-rose-100 p-2 rounded-xl flex items-start gap-1.5">
                                    <IconAlertCircle size={14} className="shrink-0 mt-0.5" />
                                    <p className="leading-normal">{errorMsg}</p>
                                </div>
                            )}
                            
                            <div className="flex items-end gap-2.5">
                                <div className="flex-1 bg-muted/40 hover:bg-muted/60 transition-colors border border-border/60 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 rounded-xl px-3 py-2 flex items-end">
                                    <textarea
                                        ref={textareaRef}
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Posez votre question médicale ou collez vos données biologiques ici... (Entrée pour envoyer, Shift+Entrée pour sauter une ligne)"
                                        className="w-full bg-transparent resize-none border-none outline-none focus:ring-0 text-sm py-1 max-h-[160px] min-h-[24px] text-foreground leading-normal"
                                    />
                                </div>
                                
                                <Button 
                                    type="submit" 
                                    disabled={!inputValue.trim() || isLoading}
                                    className="bg-primary text-primary-foreground hover:bg-primary-700 active:bg-primary-800 disabled:bg-muted disabled:text-muted-foreground/60 transition-all duration-200 shrink-0 w-11 h-11 rounded-xl shadow-soft cursor-pointer flex items-center justify-center"
                                >
                                    <IconSend size={18} />
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            </div>
        </div>
    )
}
