"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Activity, Menu, X } from "lucide-react";
import clsx from "clsx";
import Image from "next/image";

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navLinks = [
        { name: "Home", href: "/", active: true },
        { name: "Dashboard", href: "/dashboard" },
    ];

    return (
        <header
            className={clsx(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
                scrolled
                    ? "bg-white/80 backdrop-blur-xl shadow-sm"
                    : "bg-transparent"
            )}
        >
            <nav className="container-custom">
                <div className="flex h-20 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <div>
                            <Image src="/images/logo3.png" alt="Logo" width={140} height={40} />
                        </div>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-10">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={clsx(
                                    "relative px-4 py-2 text-sm font-medium transition-colors",
                                    link.active
                                        ? "text-primary-700"
                                        : "text-ink-700 hover:text-primary-700"
                                )}
                            >
                                {link.name}
                                {link.active && (
                                    <span className="absolute bottom-0 left-1/2 h-1 w-12 -translate-x-1/2 rounded-full bg-primary-700" />
                                )}
                            </Link>
                        ))}
                    </div>

                    {/* Auth buttons (desktop) */}
                    <div className="hidden md:flex items-center gap-3">
                        <Link
                            href="/login"
                            className="btn-primary"
                        >
                            Login
                        </Link>
                    </div>

                    {/* Mobile burger */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="md:hidden flex h-10 w-10 items-center justify-center rounded-lg text-ink-700 hover:bg-ink-100"
                        aria-label="Toggle menu"
                    >
                        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>

                {/* Mobile menu */}
                {mobileOpen && (
                    <div className="md:hidden absolute left-0 right-0 top-20 bg-white/95 backdrop-blur-xl border-t border-ink-100 shadow-soft animate-fade-in">
                        <div className="container-custom py-6 flex flex-col gap-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={clsx(
                                        "px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                                        link.active
                                            ? "bg-primary-50 text-primary-700"
                                            : "text-ink-700 hover:bg-ink-50"
                                    )}
                                >
                                    {link.name}
                                </Link>
                            ))}
                            <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-ink-100">
                                <Link href="/login" className="btn-primary w-full">
                                    Login
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </nav>
        </header>
    );
}