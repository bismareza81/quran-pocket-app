"use client";

import React, { useState } from "react";
import { CheckCircle2, Flame, RotateCcw, Target, Plus } from "lucide-react";
import {
  computeStreak,
  getLast7DaysData,
  getLocalDateKey,
  TilawahProgressState,
  TOTAL_QURAN_AYAHS,
} from "@/lib/tilawah";

interface TilawahTrackerProps {
  progress: TilawahProgressState;
  onUpdateTarget: (newTarget: number) => void;
  onLogManualAyahs: (count: number) => void;
  onResetProgress: () => void;
}

const TARGET_PRESETS = [
  { label: "20 Ayat / Hari", value: 20 },
  { label: "50 Ayat / Hari", value: 50 },
  { label: "100 Ayat / Hari", value: 100 },
  { label: "Khatam 30 Hari (208)", value: 208 },
];

export default function TilawahTracker({
  progress,
  onUpdateTarget,
  onLogManualAyahs,
  onResetProgress,
}: TilawahTrackerProps) {
  const [customTarget, setCustomTarget] = useState<string>(
    String(progress.dailyTargetAyahs)
  );
  const [manualAyahs, setManualAyahs] = useState<string>("10");
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  const todayKey = getLocalDateKey();
  const todayCount = progress.dailyLog[todayKey] ?? 0;
  const target = progress.dailyTargetAyahs;
  const dailyPct = Math.min(100, Math.round((todayCount / target) * 100));
  const remainingToday = Math.max(0, target - todayCount);

  const totalUniqueRead = progress.readAyatKeys.length;
  const khatamPct = Math.min(
    100,
    Number(((totalUniqueRead / TOTAL_QURAN_AYAHS) * 100).toFixed(1))
  );
  const remainingKhatamAyahs = Math.max(0, TOTAL_QURAN_AYAHS - totalUniqueRead);
  const estDaysToKhatam = Math.ceil(remainingKhatamAyahs / target);

  const streak = computeStreak(progress.dailyLog);
  const last7Days = getLast7DaysData(progress.dailyLog);
  const maxDayCount = Math.max(target, ...last7Days.map((d) => d.count), 1);

  const handleCustomTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseInt(customTarget, 10);
    if (Number.isFinite(n) && n >= 1 && n <= 6236) {
      onUpdateTarget(n);
    }
  };

  const handleManualLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseInt(manualAyahs, 10);
    if (Number.isFinite(n) && n >= 1 && n <= 1000) {
      onLogManualAyahs(n);
    }
  };

  return (
    <section
      id="progres-tilawah"
      className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 md:p-8 space-y-6 transition-colors"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E] dark:text-[#E6C78B] mb-1.5">
            Progres Tilawah &amp; Target Khatam
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
            Pencatatan Bacaan Harian
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] mt-1">
            Tersimpan otomatis di perangkat Anda. Tandai ayat saat membaca mushaf atau catat manual di bawah.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
          <div className="inline-flex items-center gap-1.5 text-[#8C6A2E] dark:text-[#E6C78B]">
            <Flame size={16} />
            <span className="tabular-nums">{streak} Hari Beruntun</span>
          </div>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 text-xs text-[#78716C] dark:text-[#A8A29E] hover:text-[#7F1D1D] dark:hover:text-[#FCA5A5] transition-colors cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 rounded bg-[#7F1D1D] text-white text-xs cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 rounded bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] text-xs cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Metrics & Progress Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Target Progress */}
        <div className="bg-[#F5EFE2] dark:bg-[#202621] border border-[#E7DEC8] dark:border-[#2E362F] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
            <span className="inline-flex items-center gap-1.5">
              <Target size={14} className="text-[#14532D] dark:text-[#34D399]" />
              Target Hari Ini
            </span>
            <span className="tabular-nums text-[#1C1917] dark:text-[#EFE9DA]">
              {todayCount} / {target} Ayat ({dailyPct}%)
            </span>
          </div>

          <div className="h-2.5 w-full bg-[#E5DEC9] dark:bg-[#2D352E] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#14532D] dark:bg-[#34D399] rounded-full transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>

          <p className="text-xs text-[#57534E] dark:text-[#D6D0C4] flex items-center gap-1.5">
            {remainingToday === 0 ? (
              <>
                <CheckCircle2 size={14} className="text-[#14532D] dark:text-[#34D399] shrink-0" />
                <span className="text-[#14532D] dark:text-[#6EE7B7] font-semibold">
                  Target harian hari ini telah tercapai.
                </span>
              </>
            ) : (
              <span className="tabular-nums">
                Tersisa {remainingToday} ayat lagi untuk mencapai target hari ini.
              </span>
            )}
          </p>
        </div>

        {/* Overall Khatam Progress */}
        <div className="bg-[#F5EFE2] dark:bg-[#202621] border border-[#E7DEC8] dark:border-[#2E362F] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
            <span>Progres Khatam 30 Juz</span>
            <span className="tabular-nums text-[#1C1917] dark:text-[#EFE9DA]">
              {totalUniqueRead.toLocaleString("id-ID")} / 6.236 Ayat ({khatamPct}%)
            </span>
          </div>

          <div className="h-2.5 w-full bg-[#E5DEC9] dark:bg-[#2D352E] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#B08840] dark:bg-[#E6C78B] rounded-full transition-all duration-300"
              style={{ width: `${khatamPct}%` }}
            />
          </div>

          <p className="text-xs text-[#57534E] dark:text-[#D6D0C4] tabular-nums">
            {remainingKhatamAyahs === 0
              ? "Alhamdulillah, seluruh 6.236 ayat telah tercatat khatam."
              : `Estimasi khatam: ~${estDaysToKhatam} hari lagi pada target ${target} ayat/hari.`}
          </p>
        </div>

        {/* 7-Day Activity Mini Chart */}
        <div className="bg-[#F5EFE2] dark:bg-[#202621] border border-[#E7DEC8] dark:border-[#2E362F] rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
            <span>Aktivitas 7 Hari Terakhir</span>
            <span className="tabular-nums">Target: {target}</span>
          </div>
          <div className="grid grid-cols-7 gap-2 items-end h-16 pt-2">
            {last7Days.map((day) => {
              const barHeight = Math.max(8, Math.round((day.count / maxDayCount) * 100));
              const metGoal = day.count >= target;
              return (
                <div
                  key={day.key}
                  className="flex flex-col items-center gap-1 h-full justify-end"
                  title={`${day.label}: ${day.count} ayat`}
                >
                  <div className="w-full flex items-end justify-center flex-1">
                    <div
                      className={`w-full max-w-[18px] rounded-t transition-all ${
                        day.count === 0
                          ? "bg-[#DFD5C0] dark:bg-[#313832]"
                          : metGoal
                          ? "bg-[#14532D] dark:bg-[#34D399]"
                          : "bg-[#B08840] dark:bg-[#E6C78B]"
                      }`}
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-[#78716C] dark:text-[#A8A29E]">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Target Config & Manual Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-[#EFE9D8] dark:border-[#2C332D]">
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#44403C] dark:text-[#D6D0C4]">
            Atur Target Harian
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {TARGET_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => {
                  onUpdateTarget(preset.value);
                  setCustomTarget(String(preset.value));
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  target === preset.value
                    ? "bg-[#14532D] text-[#FAF7F0]"
                    : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E]"
                }`}
              >
                {preset.label}
              </button>
            ))}

            <form onSubmit={handleCustomTargetSubmit} className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={6236}
                aria-label="Target ayat harian kustom"
                value={customTarget}
                onChange={(e) => setCustomTarget(e.target.value)}
                className="w-20 bg-[#FAF7F0] dark:bg-[#141815] border border-[#DFD5C0] dark:border-[#39413A] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-center text-[#1C1917] dark:text-[#EFE9DA] outline-none focus:border-[#14532D] tabular-nums"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-[#EAE1CE] dark:bg-[#2C342E] hover:bg-[#DFD5C0] dark:hover:bg-[#38423A] text-xs font-semibold text-[#1C1917] dark:text-[#EFE9DA] cursor-pointer"
              >
                Simpan
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#44403C] dark:text-[#D6D0C4]">
            Catat Tilawah Manual Hari Ini
          </p>
          <form onSubmit={handleManualLogSubmit} className="flex flex-wrap items-center gap-2">
            <input
              type="number"
              min={1}
              max={1000}
              aria-label="Jumlah ayat yang dibaca"
              value={manualAyahs}
              onChange={(e) => setManualAyahs(e.target.value)}
              className="w-24 bg-[#FAF7F0] dark:bg-[#141815] border border-[#DFD5C0] dark:border-[#39413A] rounded-lg px-3 py-1.5 text-xs font-semibold text-center text-[#1C1917] dark:text-[#EFE9DA] outline-none focus:border-[#14532D] tabular-nums"
            />
            <span className="text-xs text-[#78716C] dark:text-[#A8A29E]">ayat</span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
            >
              <Plus size={14} />
              <span>Tambahkan ke Progres</span>
            </button>
          </form>
        </div>
      </div>

      {/* Recent Logs */}
      {progress.recentLogs.length > 0 && (
        <div className="pt-3 border-t border-[#EFE9D8] dark:border-[#2C332D] space-y-2">
          <p className="text-xs font-semibold text-[#57534E] dark:text-[#D6D0C4]">
            Riwayat Catatan Terbaru
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-[#78716C] dark:text-[#A8A29E]">
            {progress.recentLogs.slice(0, 5).map((entry, idx) => (
              <span key={`${entry.timestamp}-${idx}`} className="tabular-nums">
                {entry.date} · {entry.surahName} (+{entry.ayatCount} ayat)
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
