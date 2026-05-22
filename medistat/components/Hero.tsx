"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function HeroSection() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <section className="relative h-screen overflow-hidden">
            {/* Background image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/background.png"
                    alt="background"
                    fill
                    priority
                    className="object-cover object-center"
                />
                {/* Overlay gradient – left-heavy dark blue to transparent right */}
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(105deg, rgba(20,30,90,0.55) 0%, rgba(30,50,130,0.35) 30%, rgba(60,80,180,0.10) 60%, rgba(200,210,240,0.07) 100%)",
                    }}
                />
            </div>

            {/* Content */}
            <div className="container-custom relative z-10">
                <div
                    className="flex flex-col justify-center h-screen py-16 lg:py-20"
                >
                {/* Headline */}
                <div
                    className={`max-w-xl transition-all duration-700 ${
                        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
                    }`}
                >
                    <h1
                        className="text-white font-extrabold leading-[1.05] tracking-tight"
                        style={{
                            fontSize: "clamp(2.4rem, 5vw, 3.8rem)",
                            letterSpacing: "-0.03em",
                            textShadow: "0 2px 24px rgba(10,20,80,0.18)",
                        }}
                    >
                        Plateforme
                        <br />
                        d'Intelligence
                        <br />
                        Artificielle & BI
                    </h1>

                    {/* Subtitle */}
                    <p
                        className="mt-5 text-white/80 leading-relaxed"
                        style={{
                            fontSize: "clamp(0.92rem, 1.4vw, 1.05rem)",
                            maxWidth: "34rem",
                            margin: "0.75rem 0",
                        }}
                    >
                        Diagnostic précoce des maladies chroniques par l'analyse
                        <br className="hidden sm:block" />
                        prédictive. PFA réalisé pour l'excellence clinique.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-wrap items-center gap-4 mt-8">
                        {/* Primary */}
                        <Link
                            href="/dashboard"
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: "9999px",
                                backgroundColor: "#1e3a8a",
                                padding: "0.75rem 1.6rem",
                                fontSize: "0.875rem",
                                fontWeight: 700,
                                color: "white",
                                boxShadow: "0 6px 24px rgba(20,40,120,0.35)",
                                transition: "all 0.25s",
                                letterSpacing: "-0.01em",
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = "#1e2a6e";
                                e.currentTarget.style.boxShadow = "0 10px 36px rgba(20,40,140,0.45)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = "#1e3a8a";
                                e.currentTarget.style.boxShadow = "0 6px 24px rgba(20,40,120,0.35)";
                            }}
                        >
                            Explorer le Dashboard
                        </Link>

                        {/* Secondary ghost */}
                        <a
                            href="#about"
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: "9999px",
                                border: "1.5px solid rgba(255,255,255,0.45)",
                                backgroundColor: "rgba(255,255,255,0.10)",
                                backdropFilter: "blur(12px)",
                                WebkitBackdropFilter: "blur(12px)",
                                padding: "0.75rem 1.6rem",
                                fontSize: "0.875rem",
                                fontWeight: 700,
                                color: "white",
                                transition: "all 0.25s",
                                letterSpacing: "-0.01em",
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.20)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.10)";
                            }}
                        >
                            En savoir plus
                        </a>
                    </div>
                </div>
            </div>
            </div>

            {/* Outer border glow */}
            <div
                className="absolute inset-0 rounded-3xl pointer-events-none"
                style={{
                    boxShadow: "inset 0 0 0 1.5px rgba(99,102,241,0.18)",
                }}
            />
        </section>
    );
}