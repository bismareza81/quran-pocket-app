"use client";

import React, { useRef, useState } from "react";
import { Download, Upload, X, CheckCircle2, AlertCircle } from "lucide-react";
import { downloadBackupFile, restoreBackupJson } from "@/lib/backup";

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestored: () => void;
}

export default function BackupModal({
  isOpen,
  onClose,
  onRestored,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const count = downloadBackupFile();
    setStatus({
      type: "success",
      message: `Berhasil mengunduh cadangan JSON (${count} entri pengaturan & progres).`,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = restoreBackupJson(text);
      if (result.ok) {
        setStatus({
          type: "success",
          message: `Berhasil memulihkan ${result.restoredCount} entri data. Perubahan langsung diterapkan.`,
        });
        onRestored();
      } else {
        setStatus({ type: "error", message: result.error });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Gagal membaca file cadangan.",
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div
      className="fixed inset-0 z-70 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cadangan & Pulihkan Data"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 shadow-2xl space-y-5 text-[#1C1917] dark:text-[#EFE9DA]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6A2E] dark:text-[#E6C78B]">
              Cadangan Lokal
            </p>
            <h2 className="font-display text-2xl font-semibold mt-0.5">
              Ekspor &amp; Impor JSON
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] cursor-pointer"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
          Simpan seluruh penanda ayat, doa tersimpan, progres tilawah &amp; khatam, dzikir, tasbih, lokasi shalat, dan pengaturan tampilan Anda ke satu file JSON lokal tanpa akun.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#14532D] hover:bg-[#166534] text-[#FAF7F0] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download size={15} />
            <span>Ekspor JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F3EDE0] dark:bg-[#232924] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] border border-[#DFD5C0] dark:border-[#39413A] text-xs font-semibold text-[#1C1917] dark:text-[#EFE9DA] transition-colors cursor-pointer"
          >
            <Upload size={15} />
            <span>Impor JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {status && (
          <div
            className={`flex items-start gap-2.5 p-3.5 rounded-xl text-xs leading-relaxed ${
              status.type === "success"
                ? "bg-[#ECFDF5] dark:bg-[#112A1F] text-[#14532D] dark:text-[#6EE7B7] border border-[#A7F3D0] dark:border-[#1F533B]"
                : "bg-[#FEF2F2] dark:bg-[#2D1717] text-[#991B1B] dark:text-[#FCA5A5] border border-[#FECACA] dark:border-[#5C2626]"
            }`}
          >
            {status.type === "success" ? (
              <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
            )}
            <span>{status.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
