import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "@/components/auth/auth.css";
import "@/components/landing/landing.css";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Techni Biomédica | Protegemos lo que salva vidas",
    template: "%s | Techni Biomédica",
  },
  description:
    "Techni Biomédica: servicio técnico especializado en equipamiento médico. Mantenimiento, verificación y reparación de equipos de rayos X en todo el país. Representantes oficiales de GBA y Tridiagnos.",
  icons: {
    icon: "/assets/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#07152a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
