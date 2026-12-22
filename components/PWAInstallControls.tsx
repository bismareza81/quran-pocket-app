"use client";

import React, { useEffect, useState } from "react";
import { Download, WifiOff, X } from "lucide-react";
import { useOnlineStatus, usePWAInstall } from "@/lib/usePWAInstall";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Abaikan jika browser menolak registrasi SW
    });
  }, []);

  return null;
}

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact
            ? "px-3 py-1.5 text-xs bg-[#F3EDE0] dark:bg-[#232924] text-[#1C1917] dark:text-[#EFE9DA] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E]"
            : "px-3.5 py-2 text-xs bg-[#14532D] text-[#FAF7F0] hover:bg-[#166534]"
        }`}
      >
        <Download size={14} />
        <span>Pasang Aplikasi</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold bg-[#F3EDE0] dark:bg-[#232924] text-[#1C1917] dark:text-[#EFE9DA] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download size={14} />
          <span>Pasang di iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-80 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-[#FCF9F2] dark:bg-[#191E1A] border border-[#E5DEC9] dark:border-[#313832] p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
                  Pasang di iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-[#78716C] hover:text-[#1C1917] dark:hover:text-[#EFE9DA] cursor-pointer"
                  aria-label="Tutup panduan"
                >
                  <X size={18} />
                </button>
              </div>
              <ol className="text-sm text-[#44403C] dark:text-[#D6D0C4] space-y-2 list-decimal pl-5 leading-relaxed">
                <li>
                  Ketuk tombol <strong>Bagikan (Share)</strong> di toolbar Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama</strong>.
                </li>
                <li>
                  Ketuk <strong>Tambah</strong> untuk membaca offline kapan saja.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-[#14532D] py-2.5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#166534] cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-70 flex items-center gap-2 rounded-xl bg-[#92400E] text-[#FEF3C7] border border-[#B45309] px-3.5 py-2 text-xs font-semibold shadow-lg"
    >
      <WifiOff size={14} />
      <span>Mode Offline — Menggunakan data tersimpan</span>
    </div>
  );
}
