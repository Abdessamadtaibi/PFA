"use client"
import { TrendingUp, Zap, Database, Shield } from "lucide-react";

const missions = [
    {
        icon: TrendingUp,
        title: "Précision Diagnostique",
        description:
            "Réduire les erreurs médicales par une analyse exhaustive des biomarqueurs et de l'historique clinique via des algorithmes ML avancés.",
    },
    {
        icon: Zap,
        title: "Intervention Précoce",
        description:
            "Identifier les signaux faibles des maladies chroniques avant l'apparition des symptômes critiques pour un meilleur pronostic.",
    },
    {
        icon: Database,
        title: "Centralisation BI",
        description:
            "Fédérer les données hétérogènes des établissements de santé dans un entrepôt de données unifié et sécurisé.",
    },
    {
        icon: Shield,
        title: "Éthique & Sécurité",
        description:
            "Garantir la confidentialité absolue des données patient en conformité avec les standards internationaux de santé.",
    },
];

export default function MissionSection() {
    return (
        <section id="mission" className="section-padding bg-white h-screen">
            <div className="flex container-custom">
                <div className="grid gap-12 lg:grid-cols-12 lg:gap-16" style={{ marginTop: "5rem"}}>
                    {/* Left: Title */}
                    <div className="lg:col-span-5">
                        <p className="eyebrow">— Notre Mission</p>
                        <h2 className="mt-4 text-ink-900">
                            Vision &amp; Objectifs<br />
                            Stra-tégiques
                        </h2>
                    </div>

                    {/* Right: Cards grid 2x2 */}
                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-7">
                        {missions.map((mission, idx) => {
                            const Icon = mission.icon;
                            return (
                                <article
                                    key={idx}
                                    className="group rounded-3xl border border-ink-100 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover hover:border-primary-200"
                                    style={{ padding: "1.5rem" }}
                                >
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700 transition-colors group-hover:bg-primary-700 group-hover:text-white"
                                         style={{ margin: "0 0 1rem 0" }}>
                                        <Icon size={20} strokeWidth={2.2} />
                                    </div>
                                    <h3 className="mt-5 text-lg font-bold text-ink-900">
                                        {mission.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-relaxed text-ink-500">
                                        {mission.description}
                                    </p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}