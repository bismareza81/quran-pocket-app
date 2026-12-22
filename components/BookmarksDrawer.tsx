"use client";

import React from "react";
import { Bookmark, Trash2, X } from "lucide-react";
import { AyatBookmark } from "@/lib/types";

interface BookmarksDrawerProps {
  isOpen: boolean;
  bookmarks: AyatBookmark[];
  lastRead: { nomorSurah: number; namaSurah: string; nomorAyat: number } | null;
  onJump: (surahNo: number, ayatNo: number) => void;
  onRemove: (surahNo: number, ayatNo: number) => void;
  onClose: () => void;
}

export default function BookmarksDrawer({
  isOpen,
  bookmarks,
  lastRead,
  onJump,
  onRemove,
  onClose,
}: BookmarksDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-70 bg-black/50 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Penanda Ayat Tersimpan"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F0] dark:bg-[#141815] text-[#1C1917] dark:text-[#EFE9DA] h-full overflow-y-auto p-6 shadow-2xl border-l border-[#DFD5C0] dark:border-[#313832] space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5DEC9] dark:border-[#2E362F] pb-4">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#8C6A2E] dark:text-[#E6C78B]">
              Koleksi Ayat
            </p>
            <h2 className="font-display text-2xl font-semibold">
              Penanda Tersimpan ({bookmarks.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#232924] text-xs font-semibold hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] cursor-pointer"
          >
            <X size={15} />
            <span>Tutup</span>
          </button>
        </div>

        {lastRead && (
          <div className="bg-[#FCF9F2] dark:bg-[#1C221D] border border-[#E5DEC9] dark:border-[#2E362F] rounded-xl p-4 space-y-2">
            <p className="text-xs font-medium text-[#8C6A2E] dark:text-[#E6C78B]">
              Terakhir Dibaca
            </p>
            <button
              type="button"
              onClick={() => {
                onJump(lastRead.nomorSurah, lastRead.nomorAyat);
                onClose();
              }}
              className="w-full text-left flex items-center justify-between gap-3 cursor-pointer group"
            >
              <span className="font-semibold text-sm group-hover:text-[#14532D] dark:group-hover:text-[#6EE7B7]">
                QS. {lastRead.namaSurah}, Ayat {lastRead.nomorAyat}
              </span>
              <span className="text-xs text-[#14532D] dark:text-[#6EE7B7] font-semibold">
                Lanjutkan
              </span>
            </button>
          </div>
        )}

        {bookmarks.length === 0 ? (
          <div className="py-12 text-center space-y-2 text-[#78716C] dark:text-[#A8A29E]">
            <Bookmark size={28} className="mx-auto opacity-50" />
            <p className="text-sm font-medium">Belum ada ayat yang disimpan.</p>
            <p className="text-xs leading-relaxed">
              Ketuk ikon simpan pada ayat di dalam Mushaf untuk mengoleksi ayat pilihan.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((bm) => (
              <div
                key={`${bm.surahNo}:${bm.ayatNo}`}
                className="bg-[#FCF9F2] dark:bg-[#1C221D] border border-[#E5DEC9] dark:border-[#2E362F] rounded-xl p-4 flex items-start justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onJump(bm.surahNo, bm.ayatNo);
                    onClose();
                  }}
                  className="text-left min-w-0 flex-1 space-y-1 cursor-pointer group"
                >
                  <p className="text-xs font-semibold text-[#14532D] dark:text-[#6EE7B7] group-hover:underline">
                    QS. {bm.surahName}: {bm.ayatNo}
                  </p>
                  {bm.snippet && (
                    <p className="text-xs text-[#57534E] dark:text-[#D6D0C4] line-clamp-2 leading-relaxed">
                      {bm.snippet}
                    </p>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(bm.surahNo, bm.ayatNo)}
                  className="p-1.5 rounded-lg text-[#78716C] hover:text-[#DC2626] hover:bg-[#F3EDE0] dark:hover:bg-[#2C342E] transition-colors cursor-pointer shrink-0"
                  title="Hapus penanda"
                  aria-label="Hapus penanda ayat"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
