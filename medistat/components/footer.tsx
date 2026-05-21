"use client"
import { Activity, Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const footerLinks = [
    { name: "Privacy Policy", href: "/#" },
    { name: "Terms of Service", href: "/#" },
    { name: "Support", href: "/#" },
];

function Footer() {
    return (
        <footer className="flex items-center justify-between h-30 bg-white border-t border-ink-100" style={{ margin: "0 5rem"}}>
            <div className="flex justify-between items-center gap-3">
                <Image src="/images/logo4.png" alt="logo" width={40} height={40}/>
                <p className="text-gray-500 text-sm">©  2026. MediStat</p>
            </div>
            <div className="flex gap-6 text-sm text-gray-500 hover:text-primary-700">
                { footerLinks.map((link) => (
                    <Link
                        key={link.name}
                        href={link.href}
                        className="flex gap-6 text-sm hover:text-primary-700"
                        style={{color: "text-primary-700"}}
                    >
                        {link.name.toUpperCase()}
                    </Link>
                    ))}
            </div>
        </footer>
    )
}

export default Footer
