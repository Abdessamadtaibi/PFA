import React from "react"
import Image from "next/image"

export default function RootLoading() {
    return (
        <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center gap-6">
            <div className="relative flex items-center justify-center">
                {/* Outermost breathing glow circle */}
                <div className="absolute w-44 h-44 rounded-full bg-primary/15 animate-ping" style={{ animationDuration: '3s' }} />
                {/* Medium pulsing glass circle */}
                <div className="absolute w-32 h-32 rounded-full bg-primary/10 border border-primary/30 animate-pulse" />
                {/* Custom spinning border ring */}
                <div className="absolute w-36 h-36 rounded-full border-t-2 border-primary-700 animate-spin" style={{ animationDuration: '1.4s' }} />
                
                {/* Glassmorphic Logo Container */}
                <div className="relative z-10 p-5 rounded-full bg-white/45 backdrop-blur-md border border-white/60 shadow-soft">
                    <Image 
                        src="/images/logo3.png" 
                        alt="Logo" 
                        width={130} 
                        height={38} 
                        className="object-contain animate-pulse" 
                        priority 
                    />
                </div>
            </div>
            
            <div className="flex flex-col items-center gap-1.5 text-center mt-3 animate-pulse">
                <span className="text-xs font-bold text-primary-800 uppercase tracking-widest">
                    MediStat AI & BI
                </span>
                <span className="text-[11px] text-muted-foreground">
                    Préparation de votre espace clinique sécurisé...
                </span>
            </div>
        </div>
    )
}
