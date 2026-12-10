import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { WorkspaceProvider } from "@/components/WorkspaceProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "PP PILOT STUDY — Preparação Teórica PP ANAC",
  description:
    "Plataforma pessoal inteligente de organização, cronograma adaptativo, revisões e acompanhamento para a prova teórica de Piloto Privado (PP) da ANAC.",
};

export const viewport: Viewport = {
  themeColor: "#060a13",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#060a13] text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        <WorkspaceProvider>{children}</WorkspaceProvider>
      </body>
    </html>
  );
}
