import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  title: "Nurul Qur'an Digital — Mushaf, Tajwid & Doa",
  description:
    "Mushaf Al-Qur'an digital dengan font LPMQ Isep Misbah, panduan hukum bacaan tajwid interaktif, doa dan dzikir harian, serta jadwal shalat.",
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
        className={`${cormorant.variable} ${plusJakarta.variable} antialiased bg-[#FAF7F0] text-[#1C1917]`}
      >
        {children}
      </body>
    </html>
  );
}
