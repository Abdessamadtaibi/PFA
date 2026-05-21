"use client"

import {
    Brain,
    BarChart3,
    Database,
    Network,
    ClipboardCheck,
} from "lucide-react";

export default function PerimetreSection() {
    return (
        <section className="section-padding bg-lavender-100 mesh-bg min-h-screen">
            <div className="container-custom">
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-14">
                    <p className="eyebrow">Ecosystème Digital</p>
                    <h2 className="mt-4 text-ink-900">Périmètre Fonctionnel</h2>
                </div>

                {/* Top row: 2 large cards */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
                    {/* Moteur d'Analyse IA */}
                    <article className="relative overflow-hidden rounded-3xl lg:col-span-3 bg-primary-100/60 backdrop-blur-sm border border-primary-200/40 p-8 lg:p-12 shadow-soft transition-all hover:shadow-card-hover">
                        <div className="relative z-10 gap-3">
                            <h3 className="text-2xl font-bold text-ink-900">
                                Moteur d'Analyse IA
                            </h3>
                            <p className="mt-4 text-base leading-relaxed text-ink-600 max-w-md">
                                Traitement temps réel des données cliniques avec scoring de
                                risque dynamique et alertes automatisées.
                            </p>

                            {/* ML tags */}
                            <div className="mt-8 flex flex-wrap gap-3">
                                <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-700 shadow-sm">
                                        LLMs
                                </span>
                                <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-700 shadow-sm">
                                        Gemma 4
                                </span>
                                <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-700 shadow-sm">
                                        Gemini 3 Flash
                                </span>
                            </div>
                        </div>

                        {/* Decorative gear icon */}
                        <div className="absolute right-4 bottom-4 opacity-20">
                            <Brain className="h-40 w-40 text-primary-700" strokeWidth={1} />
                        </div>
                    </article>

                    {/* Reporting BI (dark card) */}
                    <article className="relative overflow-hidden rounded-3xl lg:col-span-2 bg-card-gradient p-8 lg:p-12 shadow-card text-white transition-all hover:shadow-glow">
                        <h3 className="text-2xl font-bold">Reporting BI</h3>
                        <p className="mt-4 text-base leading-relaxed text-white/80 max-w-md">
                            Tableaux de bord interactifs pour le suivi épidémiologique et la
                            performance des soins.
                        </p>

                        {/* BI Chart preview placeholder */}
                        <div className="mt-8 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 p-8 flex items-center justify-center">
                            <BarChart3 className="h-20 w-12 text-white/70" strokeWidth={1.5} />
                        </div>
                    </article>
                </div>

                {/* Bottom row: 3 smaller cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {[
                        {
                            icon: Database,
                            title: "ETL & Stockage",
                            description:
                                "Architecture de données robuste pour l'ingestion massive.",
                        },
                        {
                            icon: Network,
                            title: "Interopérabilité",
                            description:
                                "API RESTful pour l'intégration avec les SI hospitaliers (HIS/PACS).",
                        },
                        {
                            icon: ClipboardCheck,
                            title: "Suivi Patient",
                            description:
                                "Module de recommandations cliniques personnalisées.",
                        },
                    ].map((card, idx) => {
                        const Icon = card.icon;
                        return (
                            <article
                                key={idx}
                                className="rounded-2xl bg-white p-8 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover text-center"
                            >
                                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                                    <Icon size={20} strokeWidth={2.2} />
                                </div>
                                <h3 className="mt-5 text-base font-bold text-ink-900">
                                    {card.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                                    {card.description}
                                </p>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}