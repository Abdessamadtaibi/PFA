import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Plateforme IA & BI — Diagnostic Médical",
  description:
      "Plateforme d'Intelligence Artificielle et Business Intelligence pour le diagnostic précoce et la prise en charge personnalisée des maladies chroniques.",
  keywords: [
    "PFA",
    "MGSI",
    "ENSAO",
    "BI",
    "Intelligence Artificielle",
    "Diagnostic Médical",
    "Maladies Chroniques",
  ],
};

export default function RootLayout({
                                     children,
                                   }: {
  children: React.ReactNode;
}) {
  return (
      <html lang="fr" className={jakarta.variable}>
      <body className="font-sans antialiased">
        {children}
        <Toaster richColors closeButton position="top-right" />
      </body>
      </html>
  );
}