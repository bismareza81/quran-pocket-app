import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import {
  OfflineIndicator,
  ServiceWorkerRegister,
} from "@/components/PWAInstallControls";

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#143D2B" },
    { media: "(prefers-color-scheme: dark)", color: "#101311" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Nurul Qur'an Digital — Mushaf, Tajwid, Tafsir & Doa",
  description:
    "Mushaf Al-Qur'an digital dengan font LPMQ Isep Misbah, panduan tajwid interaktif, tafsir Kemenag, audio murajaah, doa harian, dan jadwal shalat.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "NurulQuran",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${cormorant.variable} ${plusJakarta.variable} antialiased bg-[#FAF7F0] dark:bg-[#101311] text-[#1C1917] dark:text-[#EFE9DA]`}
      >
        <ServiceWorkerRegister />
        {children}
        <OfflineIndicator />
      </body>
    </html>
  );
}
