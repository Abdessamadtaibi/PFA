import React from "react"
import Image from "next/image"

export default function DashboardLoading() {
    return (
        <div className="flex-grow flex flex-col items-center justify-center min-h-[60vh] gap-5 p-6">
            <div className="relative flex items-center justify-center">
                {/* Outermost breathing glow circle */}
                <div className="absolute w-32 h-32 rounded-full bg-primary/10 animate-ping" style={{ animationDuration: '2.5s' }} />
                {/* Medium pulsing glass circle */}
                <div className="absolute w-24 h-24 rounded-full bg-primary/5 border border-primary/20 animate-pulse" />
                {/* Custom spinning border ring */}
                <div className="absolute w-28 h-28 rounded-full border-t-2 border-primary-700 animate-spin" style={{ animationDuration: '1.2s' }} />
                
                {/* Glassmorphic Logo Container */}
                <div className="relative z-10 p-4 rounded-full bg-white/40 backdrop-blur-md border border-white/50 shadow-soft">
                    <Image 
                        src="/images/logo3.png" 
                        alt="Logo" 
                        width={110} 
                        height={32} 
                        className="object-contain animate-pulse" 
                        priority 
                    />
                </div>
            </div>
            
            <div className="flex flex-col items-center gap-1 text-center mt-2">
                <span className="text-xs font-bold text-primary-700 animate-pulse uppercase tracking-wider">
                    Chargement en cours...
                </span>
                <span className="text-[11px] text-muted-foreground max-w-xs">
                    Veuillez patienter pendant la récupération de votre espace.
                </span>
            </div>
        </div>
    )
}
