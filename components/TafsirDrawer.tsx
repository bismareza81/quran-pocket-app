"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Loader2, RefreshCw, X } from "lucide-react";
import { TafsirItem } from "@/lib/types";

const TAFSIR_API_BASE = "https://equran.id/api/v2/tafsir";

interface TafsirDrawerProps {
  isOpen: boolean;
  surahNo: number;
  surahName: string;
  targetAyat: number | null;
  darkMode: boolean;
  onSelectAyat: (ayatNo: number) => void;
  onClose: () => void;
}

export default function TafsirDrawer({
  isOpen,
  surahNo,
  surahName,
  targetAyat,
  darkMode,
  onSelectAyat,
  onClose,
}: TafsirDrawerProps) {
  const [tafsirBySurah, setTafsirBySurah] = useState<Record<number, TafsirItem[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const targetKey = `${isOpen}-${surahNo}-${targetAyat ?? "all"}`;
  const [showAllOverride, setShowAllOverride] = useState<{ key: string; value: boolean } | null>(null);
  const showAll =
    showAllOverride && showAllOverride.key === targetKey
      ? showAllOverride.value
      : targetAyat === null;

  const setShowAll = (value: boolean) => {
    setShowAllOverride({ key: targetKey, value });
  };

  const items = tafsirBySurah[surahNo] ?? null;

  const fetchTafsir = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`${TAFSIR_API_BASE}/${surahNo}`);
      if (!res.ok) throw new Error("Gagal memuat tafsir");
      const json = await res.json();
      if (Array.isArray(json?.data?.tafsir)) {
        setTafsirBySurah((prev) => ({ ...prev, [surahNo]: json.data.tafsir }));
      } else {
        throw new Error("Format tafsir tidak valid");
      }
    } catch {
      setErrorMsg("Gagal memuat Tafsir Kemenag. Periksa koneksi internet Anda.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || tafsirBySurah[surahNo]) return;
    let cancelled = false;
    fetch(`${TAFSIR_API_BASE}/${surahNo}`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat tafsir");
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        if (Array.isArray(json?.data?.tafsir)) {
          setTafsirBySurah((prev) => ({ ...prev, [surahNo]: json.data.tafsir }));
          setErrorMsg(null);
        } else {
          setErrorMsg("Gagal memuat Tafsir Kemenag. Periksa koneksi internet Anda.");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg("Gagal memuat Tafsir Kemenag. Periksa koneksi internet Anda.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, surahNo, tafsirBySurah]);

  if (!isOpen) return null;

  const isLoading = loading || (!items && !errorMsg);

  const visibleItems =
    items && targetAyat !== null && !showAll
      ? items.filter((t) => t.ayat === targetAyat)
      : items || [];

  const panelBg = darkMode
    ? "bg-[#0D0F0E] text-[#F0EBE1] border-[#343C36]"
    : "bg-[#FAF7F0] text-[#1C1917] border-[#DFD5C0]";
  const cardBg = darkMode
    ? "bg-[#151816] border-[#2E3630]"
    : "bg-[#FCF9F2] border-[#E5DEC9]";
  const muted = darkMode ? "text-[#B8B2A6]" : "text-[#78716C]";
  const borderLine = darkMode ? "border-[#2E3630]" : "border-[#E5DEC9]";

  return (
    <div
      className="fixed inset-0 z-70 bg-black/60 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Tafsir Kemenag ${surahName}`}
      onClick={onClose}
    >
      <div
        className={`w-full max-w-2xl h-full overflow-y-auto p-5 sm:p-8 shadow-2xl border-l space-y-6 ${panelBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`flex items-start justify-between gap-4 pb-4 border-b ${borderLine}`}>
          <div className="space-y-1">
            <p className={`text-xs font-semibold ${darkMode ? "text-[#E6C78B]" : "text-[#8C6A2E]"}`}>
              Tafsir Kemenag RI
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              QS. {surahName}
              {targetAyat !== null && !showAll ? `, Ayat ${targetAyat}` : ""}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              darkMode
                ? "bg-[#232924] text-[#EFE9DA] hover:bg-[#2C342E]"
                : "bg-[#F3EDE0] text-[#1C1917] hover:bg-[#EAE1CE]"
            }`}
          >
            <X size={15} />
            <span>Tutup</span>
          </button>
        </div>

        {/* Filter single vs all ayat */}
        {items && targetAyat !== null && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAll(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                !showAll
                  ? "bg-[#14532D] text-[#FAF7F0]"
                  : darkMode
                  ? "bg-[#232924] text-[#D6D0C4]"
                  : "bg-[#F3EDE0] text-[#44403C]"
              }`}
            >
              Ayat {targetAyat} saja
            </button>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                showAll
                  ? "bg-[#14532D] text-[#FAF7F0]"
                  : darkMode
                  ? "bg-[#232924] text-[#D6D0C4]"
                  : "bg-[#F3EDE0] text-[#44403C]"
              }`}
            >
              Semua Tafsir ({items.length})
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-[#14532D] dark:text-[#34D399]" size={30} />
            <p className={`text-xs font-medium ${muted}`}>Memuat Tafsir Kemenag...</p>
          </div>
        ) : errorMsg ? (
          <div className={`border rounded-2xl p-8 text-center space-y-4 ${cardBg}`}>
            <p className="text-sm text-[#DC2626] dark:text-[#FCA5A5]">{errorMsg}</p>
            <button
              type="button"
              onClick={fetchTafsir}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>Muat Ulang</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleItems.map((t) => (
              <article
                key={t.ayat}
                className={`border rounded-2xl p-5 sm:p-6 space-y-3 ${cardBg}`}
              >
                <div className={`flex items-center justify-between gap-3 border-b pb-2.5 ${borderLine}`}>
                  <span
                    className={`inline-flex items-center gap-2 text-xs font-semibold ${
                      darkMode ? "text-[#6EE7B7]" : "text-[#14532D]"
                    }`}
                  >
                    <BookOpen size={14} />
                    <span>Ayat {t.ayat}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAyat(t.ayat);
                      onClose();
                    }}
                    className={`text-xs font-medium hover:underline cursor-pointer ${muted}`}
                  >
                    Lompat ke ayat
                  </button>
                </div>
                <p
                  className={`text-sm leading-relaxed whitespace-pre-line ${
                    darkMode ? "text-[#DED8CA]" : "text-[#44403C]"
                  }`}
                >
                  {t.teks}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
