"use client";

import React, { useState } from "react";
import {
  Bookmark,
  BookmarkPlus,
  Check,
  Clock,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { AudioRepeatMode, AudioTimestampBookmark, QARI_OPTIONS } from "@/lib/types";
import { formatAudioTime } from "@/lib/prayer";

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

export interface ActiveAudioState {
  ayat: number; // 0 untuk full surat
  url: string;
  surahNo: number;
  surahName: string;
  isFullSurah?: boolean;
}

interface AudioPlayerBarProps {
  playingAudio: ActiveAudioState;
  qariName: string;
  isPlaying: boolean;
  repeatMode: AudioRepeatMode;
  playbackSpeed: number;
  currentTime: number;
  duration: number;
  rangeLoop?: { startAyat: number; endAyat: number; active: boolean; surahNo: number } | null;
  audioBookmarks: AudioTimestampBookmark[];
  onSaveTimestamp: (label?: string) => void;
  onJumpTimestamp: (bm: AudioTimestampBookmark) => void;
  onDeleteTimestamp: (id: string) => void;
  onTogglePlay: () => void;
  onPrevAyat: () => void;
  onNextAyat: () => void;
  onCycleRepeat: () => void;
  onChangeSpeed: (speed: number) => void;
  onSeek: (time: number) => void;
  onClose: () => void;
}

export default function AudioPlayerBar({
  playingAudio,
  qariName,
  isPlaying,
  repeatMode,
  playbackSpeed,
  currentTime,
  duration,
  rangeLoop,
  audioBookmarks,
  onSaveTimestamp,
  onJumpTimestamp,
  onDeleteTimestamp,
  onTogglePlay,
  onPrevAyat,
  onNextAyat,
  onCycleRepeat,
  onChangeSpeed,
  onSeek,
  onClose,
}: AudioPlayerBarProps) {
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [noteInput, setNoteInput] = useState("");

  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const safeCurrent = Math.min(currentTime, safeDuration || currentTime);

  const nextSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackSpeed);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    onChangeSpeed(next);
  };

  const handleSave = (label?: string) => {
    onSaveTimestamp(label?.trim() || undefined);
    setJustSaved(true);
    setNoteInput("");
    setTimeout(() => setJustSaved(false), 1600);
  };

  const repeatLabel =
    repeatMode === "loop"
      ? playingAudio.isFullSurah
        ? "Ulangi Surat"
        : "Ulangi Ayat"
      : repeatMode === "auto"
      ? "Lanjut Otomatis"
      : "Putar Sekali";

  // Prioritaskan penanda dari surat yang sedang diputar di atas daftar
  const sortedBookmarks = [...audioBookmarks].sort((a, b) => {
    const aSame = a.surahNo === playingAudio.surahNo ? 1 : 0;
    const bSame = b.surahNo === playingAudio.surahNo ? 1 : 0;
    if (aSame !== bSame) return bSame - aSame;
    return b.savedAt - a.savedAt;
  });

  const getQariLabel = (code: string) =>
    QARI_OPTIONS.find((q) => q.code === code)?.name ?? "Qari";

  return (
    <div className="fixed bottom-4 inset-x-0 flex flex-col items-center gap-2 z-60 px-3 sm:px-4 pointer-events-none">
      {/* Slide-up Saved Audio Timestamps Panel */}
      {showBookmarks && (
        <div
          className="pointer-events-auto bg-[#161917] text-[#F0EBE1] border border-[#3B443E] shadow-2xl rounded-2xl p-4 max-w-2xl w-full space-y-3"
          role="dialog"
          aria-label="Penanda Waktu Audio Tersimpan"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#2B332E] pb-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E6C78B]">
              <Clock size={14} />
              <span>Penanda Waktu Audio ({audioBookmarks.length})</span>
            </div>
            <button
              type="button"
              onClick={() => setShowBookmarks(false)}
              className="p-1 rounded-md text-[#B8B2A6] hover:text-[#F0EBE1] cursor-pointer"
              aria-label="Tutup daftar penanda waktu"
            >
              <X size={14} />
            </button>
          </div>

          {/* Save with optional short label */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave(noteInput);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={`Catatan untuk ${formatAudioTime(safeCurrent)} (opsional)...`}
              maxLength={60}
              className="flex-1 bg-[#0C0F0D] border border-[#343C37] rounded-lg px-3 py-1.5 text-xs text-[#F0EBE1] placeholder:text-[#8E897F] outline-none focus:border-[#E6C78B]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-[#FAF7F0] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              {justSaved ? <Check size={13} /> : <BookmarkPlus size={13} />}
              <span>{justSaved ? "Tersimpan" : "Simpan Detik"}</span>
            </button>
          </form>

          {sortedBookmarks.length === 0 ? (
            <p className="text-xs text-[#B8B2A6] py-3 text-center">
              Belum ada penanda waktu. Tekan ikon tambah penanda saat audio diputar.
            </p>
          ) : (
            <ul className="max-h-52 overflow-y-auto divide-y divide-[#252C28] pr-1">
              {sortedBookmarks.map((bm) => (
                <li
                  key={bm.id}
                  className="py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onJumpTimestamp(bm);
                      setShowBookmarks(false);
                    }}
                    className="flex-1 flex items-center gap-2.5 text-left min-w-0 hover:bg-white/5 rounded-lg p-1.5 -m-1.5 transition-colors cursor-pointer"
                  >
                    <span className="px-2 py-1 rounded-md bg-[#14532D]/50 border border-[#2D6A46] text-[#86EFAC] font-bold tabular-nums shrink-0">
                      {formatAudioTime(bm.timeSeconds)}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-[#F0EBE1] truncate">
                        {bm.surahName} · {bm.isFullSurah ? "Surat Penuh" : `Ayat ${bm.ayatNo}`}
                        {bm.label ? ` — ${bm.label}` : ""}
                      </span>
                      <span className="block text-[11px] text-[#B8B2A6] truncate">
                        {getQariLabel(bm.qariCode)}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTimestamp(bm.id)}
                    className="p-1.5 rounded-lg text-[#B8B2A6] hover:text-[#FCA5A5] hover:bg-white/5 cursor-pointer shrink-0"
                    aria-label="Hapus penanda waktu"
                    title="Hapus"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Main Floating Bar */}
      <div className="pointer-events-auto bg-[#161917] text-[#F0EBE1] border border-[#3B443E] shadow-2xl rounded-2xl px-4 py-3 max-w-2xl w-full space-y-2.5">
        {/* Progress Scrubber + Timestamp Markers */}
        <div className="flex items-center gap-2.5 text-[10px] text-[#B8B2A6] tabular-nums">
          <span className="w-9 text-right">{formatAudioTime(safeCurrent)}</span>
          <div className="relative flex-1 flex items-center">
            <input
              type="range"
              aria-label="Geser posisi audio"
              min={0}
              max={safeDuration || 100}
              step={0.1}
              value={safeDuration > 0 ? safeCurrent : 0}
              disabled={safeDuration <= 0}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="w-full h-1.5 accent-[#E6C78B] cursor-pointer disabled:opacity-50 relative z-10"
            />
            {safeDuration > 0 &&
              audioBookmarks
                .filter(
                  (bm) =>
                    bm.surahNo === playingAudio.surahNo &&
                    bm.isFullSurah === !!playingAudio.isFullSurah &&
                    bm.ayatNo === playingAudio.ayat &&
                    bm.timeSeconds <= safeDuration
                )
                .map((bm) => (
                  <span
                    key={bm.id}
                    aria-hidden="true"
                    title={bm.label || `Penanda ${formatAudioTime(bm.timeSeconds)}`}
                    className="absolute top-1/2 -translate-y-1/2 w-1.5 h-3 rounded-full bg-[#6EE7B7] pointer-events-none z-20"
                    style={{ left: `${(bm.timeSeconds / safeDuration) * 100}%` }}
                  />
                ))}
          </div>
          <span className="w-9">{formatAudioTime(safeDuration)}</span>
        </div>

        {/* Info & Controls */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 bg-[#14532D] rounded-lg flex items-center justify-center text-[#E6C78B] shrink-0">
              <Volume2 size={17} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#E6C78B] truncate">
                {playingAudio.surahName}
                <span aria-hidden="true"> · </span>
                {playingAudio.isFullSurah ? (
                  "Surat Penuh"
                ) : (
                  <>
                    Ayat <span className="tabular-nums">{playingAudio.ayat}</span>
                  </>
                )}
              </p>
              <p className="text-[11px] text-[#CFC9BC] truncate">
                {qariName}
                {rangeLoop?.active && rangeLoop.surahNo === playingAudio.surahNo && !playingAudio.isFullSurah && (
                  <span className="ml-1.5 text-[#6EE7B7] font-semibold tabular-nums">
                    · Loop {rangeLoop.startAyat}–{rangeLoop.endAyat}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Quick-Save Timestamp Button */}
            <button
              type="button"
              onClick={() => handleSave()}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                justSaved
                  ? "text-[#6EE7B7] bg-[#14532D]/50"
                  : "text-[#E6C78B] hover:bg-white/10"
              }`}
              title={`Simpan penanda waktu (${formatAudioTime(safeCurrent)})`}
              aria-label="Simpan penanda waktu audio"
            >
              {justSaved ? <Check size={16} /> : <BookmarkPlus size={16} />}
            </button>

            {/* Open Saved Timestamps List */}
            <button
              type="button"
              onClick={() => setShowBookmarks((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                showBookmarks
                  ? "bg-[#E6C78B] text-[#161917]"
                  : "text-[#D9D3C7] hover:bg-white/10"
              }`}
              title="Daftar penanda waktu audio"
              aria-label={`Lihat penanda waktu audio (${audioBookmarks.length})`}
            >
              <Bookmark size={14} fill={showBookmarks ? "currentColor" : "none"} />
              <span className="tabular-nums">{audioBookmarks.length}</span>
            </button>

            <button
              type="button"
              onClick={nextSpeed}
              className="px-2 py-1.5 rounded-lg text-[11px] font-bold tabular-nums text-[#E6C78B] bg-white/10 hover:bg-white/15 transition-colors cursor-pointer hidden sm:inline-flex"
              title="Ubah kecepatan bacaan"
              aria-label={`Kecepatan audio ${playbackSpeed}x`}
            >
              {playbackSpeed}x
            </button>

            <button
              type="button"
              onClick={onCycleRepeat}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                repeatMode !== "once"
                  ? "text-[#E6C78B] bg-white/10"
                  : "text-[#B8B2A6] hover:text-white"
              }`}
              title={`Mode ulang: ${repeatLabel}`}
              aria-label={`Mode ulang: ${repeatLabel}`}
            >
              {repeatMode === "loop" ? <Repeat1 size={16} /> : <Repeat size={16} />}
            </button>

            {!playingAudio.isFullSurah && (
              <button
                type="button"
                onClick={onPrevAyat}
                className="p-1.5 rounded-lg text-[#D9D3C7] hover:text-white hover:bg-white/10 transition-colors cursor-pointer hidden sm:inline-flex"
                title="Ayat sebelumnya"
                aria-label="Ayat sebelumnya"
              >
                <SkipBack size={16} />
              </button>
            )}

            <button
              type="button"
              onClick={onTogglePlay}
              className="w-9 h-9 bg-[#14532D] hover:bg-[#166534] text-[#FAF7F0] rounded-xl flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isPlaying ? "Jeda audio" : "Putar audio"}
            >
              {isPlaying ? <Pause size={17} /> : <Play size={17} className="ml-0.5" />}
            </button>

            {!playingAudio.isFullSurah && (
              <button
                type="button"
                onClick={onNextAyat}
                className="p-1.5 rounded-lg text-[#D9D3C7] hover:text-white hover:bg-white/10 transition-colors cursor-pointer hidden sm:inline-flex"
                title="Ayat berikutnya"
                aria-label="Ayat berikutnya"
              >
                <SkipForward size={16} />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[#B8B2A6] hover:text-white transition-colors cursor-pointer"
              aria-label="Tutup pemutar audio"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
