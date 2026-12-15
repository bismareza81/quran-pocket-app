"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  Hash,
  Info,
  Moon,
  Pause,
  Play,
  Sparkles,
  Sun,
  Volume2,
  X,
} from "lucide-react";
import { Ayat, QARI_OPTIONS, QariCode, QuranLang, SurahDetail } from "@/lib/types";
import {
  collectSurahTajwidCounts,
  TAJWID_RULE_LIST,
  TAJWID_RULES,
  TajwidRuleId,
  toArabicNumerals,
} from "@/lib/tajwid";
import { getLocalDateKey, TilawahProgressState } from "@/lib/tilawah";
import TajwidText from "./TajwidText";
import TajwidGuideSection from "./TajwidGuideSection";

export type MushafViewMode = "mushaf" | "list" | "translation";

interface MushafReaderProps {
  surahDetail: SurahDetail;
  viewMode: MushafViewMode;
  setViewMode: (m: MushafViewMode) => void;
  quranLang: QuranLang;
  onChangeLang: (lang: QuranLang) => void;
  mushafDark: boolean;
  onToggleMushafDark: () => void;
  selectedQari: QariCode;
  setSelectedQari: (q: QariCode) => void;
  playingAudio: { ayat: number; url: string; surahNo: number } | null;
  isPlaying: boolean;
  onToggleAudio: (ayat: Ayat) => void;
  onBookmarkAyat: (ayatNo: number) => void;
  lastRead: { nomorSurah: number; namaSurah: string; nomorAyat: number } | null;
  tilawahProgress: TilawahProgressState;
  onToggleAyatRead: (surahNo: number, surahName: string, ayatNo: number) => void;
  onMarkSurahRead: (surahNo: number, surahName: string, totalAyat: number) => void;
  onBack: () => void;
  onNavigateSurah: (nomor: number) => void;
  ayatRefs: React.MutableRefObject<Record<number, HTMLElement | null>>;
}

function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]*>/g, "");
}

function AyahRosette({
  number,
  active,
  bookmarked,
  darkMode,
}: {
  number: number;
  active: boolean;
  bookmarked: boolean;
  darkMode: boolean;
}) {
  const stroke = darkMode
    ? active
      ? "#34D399"
      : bookmarked
      ? "#FBBF24"
      : "#B89451"
    : active
    ? "#14532D"
    : bookmarked
    ? "#B45309"
    : "#A68246";

  const outerFill = darkMode
    ? active
      ? "#133325"
      : bookmarked
      ? "#382912"
      : "#222723"
    : active
    ? "#ECFDF5"
    : bookmarked
    ? "#FEF3C7"
    : "#FAF4E6";

  const innerFill = darkMode ? "#181C19" : "#FCF9F2";
  const textColor = darkMode
    ? active
      ? "text-[#6EE7B7]"
      : "text-[#EFE9DA]"
    : active
    ? "text-[#14532D]"
    : "text-[#292524]";

  return (
    <span className="relative inline-flex items-center justify-center w-11 h-11 select-none">
      <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
        <polygon
          points="24,2 30,10 40,8 38,18 46,24 38,30 40,40 30,38 24,46 18,38 8,40 10,30 2,24 10,18 8,8 18,10"
          fill={outerFill}
          stroke={stroke}
          strokeWidth="1.4"
        />
        <circle
          cx="24"
          cy="24"
          r="14.5"
          fill={innerFill}
          stroke={stroke}
          strokeWidth="1"
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center mushaf-font text-[15px] font-bold leading-none ${textColor}`}
        style={{ direction: "ltr" }}
      >
        {toArabicNumerals(number)}
      </span>
    </span>
  );
}

export default function MushafReader({
  surahDetail,
  viewMode,
  setViewMode,
  quranLang,
  onChangeLang,
  mushafDark,
  onToggleMushafDark,
  selectedQari,
  setSelectedQari,
  playingAudio,
  isPlaying,
  onToggleAudio,
  onBookmarkAyat,
  lastRead,
  tilawahProgress,
  onToggleAyatRead,
  onMarkSurahRead,
  onBack,
  onNavigateSurah,
  ayatRefs,
}: MushafReaderProps) {
  const [showTajwid, setShowTajwid] = useState<boolean>(true);
  const [focusedRule, setFocusedRule] = useState<TajwidRuleId | null>(null);
  const [inspectedRule, setInspectedRule] = useState<TajwidRuleId | null>(null);
  const [showTajwidDrawer, setShowTajwidDrawer] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");
  const [showJumpMenu, setShowJumpMenu] = useState<boolean>(false);
  const [jumpAyatInput, setJumpAyatInput] = useState<string>("");

  const tajwidCounts = useMemo(
    () => collectSurahTajwidCounts(surahDetail.ayat),
    [surahDetail.ayat]
  );

  const activeRulesInSurah = useMemo(
    () => TAJWID_RULE_LIST.filter((r) => (tajwidCounts[r.id] ?? 0) > 0),
    [tajwidCounts]
  );

  const readSet = useMemo(
    () => new Set(tilawahProgress.readAyatKeys),
    [tilawahProgress.readAyatKeys]
  );

  const readInThisSurah = useMemo(() => {
    let count = 0;
    for (const a of surahDetail.ayat) {
      if (readSet.has(`${surahDetail.nomor}:${a.nomorAyat}`)) count++;
    }
    return count;
  }, [readSet, surahDetail.ayat, surahDetail.nomor]);

  const isSurahCompleted = readInThisSurah >= surahDetail.jumlahAyat;
  const todayKey = getLocalDateKey();
  const todayCount = tilawahProgress.dailyLog[todayKey] ?? 0;
  const dailyTarget = tilawahProgress.dailyTargetAyahs;
  const dailyPct = Math.min(100, Math.round((todayCount / dailyTarget) * 100));

  const scrollToAyat = (nomorAyat: number) => {
    const target = ayatRefs.current[nomorAyat];
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      setShowJumpMenu(false);
      setJumpAyatInput("");
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpAyatInput, 10);
    if (Number.isFinite(num) && num >= 1 && num <= surahDetail.jumlahAyat) {
      scrollToAyat(num);
    }
  };

  const handleSelectRule = (ruleId: TajwidRuleId) => {
    setInspectedRule(ruleId);
    setFocusedRule((prev) => (prev === ruleId ? null : ruleId));
  };

  const fontSizeClass =
    fontSize === "sm"
      ? "text-[28px] md:text-[32px] leading-[2.45]"
      : fontSize === "lg"
      ? "text-[38px] md:text-[44px] leading-[2.7]"
      : "text-[32px] md:text-[38px] leading-[2.55]";

  const inspectedInfo = inspectedRule ? TAJWID_RULES[inspectedRule] : null;
  const isThisSurahPlaying = playingAudio?.surahNo === surahDetail.nomor && isPlaying;

  // Nocturnal vs Light Archival Tokens
  const wrapperShell = mushafDark
    ? "bg-[#111412] text-[#EFE9DA] rounded-3xl p-4 sm:p-6 md:p-8 border border-[#2B302C]"
    : "";
  const panelSurface = mushafDark
    ? "bg-[#191E1A] border-[#313832] text-[#EFE9DA]"
    : "bg-[#FCF9F2] border-[#E5DEC9] text-[#1C1917]";
  const subtleSurface = mushafDark
    ? "bg-[#232924] text-[#D6D0C4] hover:bg-[#2C342E]"
    : "bg-[#F3EDE0] text-[#44403C] hover:bg-[#EAE1CE]";
  const segmentedSurface = mushafDark ? "bg-[#232924]" : "bg-[#EFE8D6]";
  const segmentedActive = mushafDark
    ? "bg-[#14532D] text-[#FAF7F0]"
    : "bg-[#FCF9F2] text-[#14532D] shadow-xs";
  const segmentedInactive = mushafDark
    ? "text-[#A8A29E] hover:text-[#EFE9DA]"
    : "text-[#57534E] hover:text-[#1C1917]";
  const mutedText = mushafDark ? "text-[#A8A29E]" : "text-[#78716C]";
  const dividerBorder = mushafDark ? "border-[#2D342E]" : "border-[#E7DEC8]";

  const getTranslationText = (a: Ayat) => {
    if (quranLang === "en") return a.teksEnglish || a.teksIndonesia || "";
    return a.teksIndonesia || a.teksEnglish || "";
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 md:py-10">
      <div className={`space-y-5 transition-colors duration-200 ${wrapperShell}`}>
        {/* Mushaf Reader Workspace Toolbar */}
        <div
          className={`border rounded-2xl p-3 sm:p-4 flex flex-col gap-3 ${panelSurface}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onBack}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${subtleSurface}`}
              >
                <ArrowLeft size={15} />
                <span>Daftar Surat</span>
              </button>

              {/* 3-Mode Segmented View Switch */}
              <div className={`flex flex-wrap p-1 rounded-lg gap-0.5 ${segmentedSurface}`}>
                <button
                  onClick={() => setViewMode("mushaf")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    viewMode === "mushaf" ? segmentedActive : segmentedInactive
                  }`}
                >
                  Halaman Mushaf
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    viewMode === "list" ? segmentedActive : segmentedInactive
                  }`}
                >
                  Ayat &amp; Terjemahan
                </button>
                <button
                  onClick={() => setViewMode("translation")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    viewMode === "translation" ? segmentedActive : segmentedInactive
                  }`}
                >
                  Terjemahannya saja
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Language Switch (ID / EN via equran.id/api/en) */}
              <div
                className={`flex p-1 rounded-lg ${segmentedSurface}`}
                role="group"
                aria-label="Bahasa terjemahan"
              >
                <button
                  onClick={() => onChangeLang("id")}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                    quranLang === "id" ? segmentedActive : segmentedInactive
                  }`}
                  title="Terjemahan Bahasa Indonesia"
                >
                  ID
                </button>
                <button
                  onClick={() => onChangeLang("en")}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                    quranLang === "en" ? segmentedActive : segmentedInactive
                  }`}
                  title="English Translation (equran.id/api/en)"
                >
                  EN
                </button>
              </div>

              {/* Mushaf Dedicated Dark Theme Toggle */}
              <button
                onClick={onToggleMushafDark}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mushafDark
                    ? "bg-[#E6C78B] text-[#1C1917] hover:bg-[#DFBA72]"
                    : "bg-[#232924] text-[#FAF7F0] hover:bg-[#143D2B]"
                }`}
                title={
                  mushafDark
                    ? "Kembali ke tema siang mushaf"
                    : "Aktifkan tema gelap khusus Mushaf malam"
                }
              >
                {mushafDark ? <Sun size={14} /> : <Moon size={14} />}
                <span>{mushafDark ? "Mode Siang" : "Mode Malam"}</span>
              </button>

              {viewMode !== "translation" && (
                <button
                  onClick={() => {
                    setShowTajwid((v) => !v);
                    if (showTajwid) {
                      setFocusedRule(null);
                      setInspectedRule(null);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    showTajwid
                      ? "bg-[#14532D] text-[#FAF7F0]"
                      : subtleSurface
                  }`}
                >
                  <Sparkles size={14} />
                  <span>Tajwid {showTajwid ? "Aktif" : "Mati"}</span>
                </button>
              )}

              <button
                onClick={() => setShowTajwidDrawer(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${subtleSurface}`}
              >
                <BookOpen size={14} className={mushafDark ? "text-[#E6C78B]" : "text-[#8C6A2E]"} />
                <span>Panduan Tajwid</span>
              </button>

              <select
                aria-label="Pilih Qari"
                value={selectedQari}
                onChange={(e) => setSelectedQari(e.target.value as QariCode)}
                className={`border rounded-lg px-2.5 py-2 text-xs font-medium outline-none focus:border-[#14532D] cursor-pointer ${
                  mushafDark
                    ? "bg-[#232924] border-[#39413A] text-[#EFE9DA]"
                    : "bg-[#F3EDE0] border-[#DFD5C0] text-[#1C1917]"
                }`}
              >
                {QARI_OPTIONS.map((q) => (
                  <option key={q.code} value={q.code}>
                    Qari: {q.name}
                  </option>
                ))}
              </select>

              {viewMode !== "translation" && (
                <div
                  className={`flex items-center p-1 rounded-lg ${segmentedSurface}`}
                  role="group"
                  aria-label="Ukuran huruf Arab"
                >
                  {(["sm", "md", "lg"] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`px-2 py-1 rounded text-xs font-semibold uppercase cursor-pointer ${
                        fontSize === sz ? segmentedActive : segmentedInactive
                      }`}
                      title={`Ukuran teks ${sz.toUpperCase()}`}
                    >
                      {sz === "sm" ? "A-" : sz === "md" ? "A" : "A+"}
                    </button>
                  ))}
                </div>
              )}

              {/* Jump to Ayat */}
              <div className="relative">
                <button
                  onClick={() => setShowJumpMenu((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    showJumpMenu ? "bg-[#14532D] text-[#FAF7F0]" : subtleSurface
                  }`}
                  title="Lompat ke Ayat"
                >
                  <Hash size={14} />
                  <span>Ayat</span>
                </button>

                {showJumpMenu && (
                  <form
                    onSubmit={handleJumpSubmit}
                    className={`absolute right-0 mt-2 w-64 border rounded-xl shadow-xl p-4 z-30 space-y-3 ${
                      mushafDark
                        ? "bg-[#1E241F] border-[#8F723B] text-[#EFE9DA]"
                        : "bg-[#FCF9F2] border-[#C9A96E] text-[#1C1917]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">
                        Lompat ke Ayat (1–{surahDetail.jumlahAyat})
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowJumpMenu(false)}
                        className={`${mutedText} cursor-pointer`}
                        aria-label="Tutup"
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        autoFocus
                        type="number"
                        min={1}
                        max={surahDetail.jumlahAyat}
                        value={jumpAyatInput}
                        onChange={(e) => setJumpAyatInput(e.target.value)}
                        placeholder="No. ayat"
                        className={`w-full border rounded-lg px-3 py-2 text-sm font-semibold text-center outline-none focus:border-[#14532D] ${
                          mushafDark
                            ? "bg-[#141815] border-[#39413A] text-[#EFE9DA]"
                            : "bg-[#FAF7F0] border-[#DFD5C0] text-[#1C1917]"
                        }`}
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] cursor-pointer shrink-0"
                      >
                        Buka
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Compact Daily Tilawah Bar inside Mushaf Toolbar */}
          <div
            className={`pt-2.5 border-t flex flex-wrap items-center justify-between gap-3 text-xs ${dividerBorder}`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-[220px]">
              <span className={`font-medium whitespace-nowrap ${mutedText}`}>
                Target Hari Ini:
              </span>
              <div
                className={`flex-1 max-w-xs h-2 rounded-full overflow-hidden ${
                  mushafDark ? "bg-[#2C342E]" : "bg-[#E5DEC9]"
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    mushafDark ? "bg-[#34D399]" : "bg-[#14532D]"
                  }`}
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
              <span className="font-semibold tabular-nums whitespace-nowrap">
                {todayCount}/{dailyTarget} Ayat
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className={`tabular-nums ${mutedText}`}>
                Surat ini: {readInThisSurah}/{surahDetail.jumlahAyat} ayat dibaca
              </span>
              <button
                onClick={() =>
                  onMarkSurahRead(
                    surahDetail.nomor,
                    surahDetail.namaLatin,
                    surahDetail.jumlahAyat
                  )
                }
                disabled={isSurahCompleted}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  isSurahCompleted
                    ? mushafDark
                      ? "bg-[#133325] text-[#6EE7B7] cursor-default"
                      : "bg-[#ECFDF5] text-[#14532D] cursor-default"
                    : "bg-[#14532D] text-[#FAF7F0] hover:bg-[#166534] cursor-pointer"
                }`}
              >
                <CheckCircle2 size={14} />
                <span>
                  {isSurahCompleted ? "Surat Tercatat Selesai" : "Catat Selesai Surat"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Tajwid Legend & Filter Strip */}
        {viewMode !== "translation" && showTajwid && activeRulesInSurah.length > 0 && (
          <div className={`border rounded-2xl p-4 space-y-3 ${panelSurface}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className={`flex items-center gap-2 text-xs ${mutedText}`}>
                <Info size={14} className={mushafDark ? "text-[#E6C78B]" : "text-[#8C6A2E]"} />
                <span>
                  Klik hukum tajwid di bawah atau langsung pada lafal Arab untuk melihat cara membacanya:
                </span>
              </div>
              {focusedRule && (
                <button
                  onClick={() => {
                    setFocusedRule(null);
                    setInspectedRule(null);
                  }}
                  className={`text-xs font-semibold hover:underline cursor-pointer ${
                    mushafDark ? "text-[#6EE7B7]" : "text-[#14532D]"
                  }`}
                >
                  Tampilkan Semua Hukum Tajwid
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {activeRulesInSurah.map((rule) => {
                const isFocused = focusedRule === rule.id;
                const count = tajwidCounts[rule.id] ?? 0;
                const chipColor = mushafDark ? rule.darkColorHex : rule.colorHex;
                const chipBg = isFocused
                  ? mushafDark
                    ? rule.darkBgTint
                    : rule.bgTint
                  : mushafDark
                  ? "#232924"
                  : "#FAF7F0";

                return (
                  <button
                    key={rule.id}
                    onClick={() => handleSelectRule(rule.id)}
                    style={{
                      borderColor: isFocused
                        ? chipColor
                        : mushafDark
                        ? "#343C35"
                        : "#E2D9C5",
                      backgroundColor: chipBg,
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                      mushafDark ? "text-[#EFE9DA]" : "text-[#1C1917]"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: chipColor }}
                      aria-hidden="true"
                    />
                    <span>{rule.shortLabel}</span>
                    <span className={`${mutedText} tabular-nums`}>({count})</span>
                  </button>
                );
              })}
            </div>

            {inspectedInfo && (
              <div
                className={`mt-2 pt-3 border-t flex flex-col md:flex-row md:items-center justify-between gap-4 ${dividerBorder}`}
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className={`flex flex-wrap items-center gap-2 text-xs ${mutedText}`}>
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{
                        backgroundColor: mushafDark
                          ? inspectedInfo.darkColorHex
                          : inspectedInfo.colorHex,
                      }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-semibold"
                      style={{
                        color: mushafDark
                          ? inspectedInfo.darkColorHex
                          : inspectedInfo.colorHex,
                      }}
                    >
                      {inspectedInfo.name}
                    </span>
                    <span>·</span>
                    <span>{inspectedInfo.category}</span>
                    <span>·</span>
                    <span>{inspectedInfo.duration}</span>
                  </div>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed ${
                      mushafDark ? "text-[#D6D0C4]" : "text-[#44403C]"
                    }`}
                  >
                    {inspectedInfo.description} {inspectedInfo.howToRead}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className={`block text-[11px] ${mutedText}`}>Huruf:</span>
                    <span className="mushaf-font text-xl">{inspectedInfo.letters}</span>
                  </div>
                  <button
                    onClick={() => setShowTajwidDrawer(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] cursor-pointer whitespace-nowrap"
                  >
                    Panduan Lengkap
                  </button>
                  <button
                    onClick={() => {
                      setInspectedRule(null);
                      setFocusedRule(null);
                    }}
                    className={`p-1.5 cursor-pointer ${mutedText}`}
                    aria-label="Tutup detail tajwid"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Authentic Mushaf Page Frame */}
        <div
          className={`${
            mushafDark ? "mushaf-page-frame-dark" : "mushaf-page-frame"
          } rounded-2xl px-5 py-7 sm:px-10 sm:py-10 md:px-14 md:py-12 space-y-8 transition-colors duration-200`}
        >
          {/* Mushaf Top Running Header */}
          <div
            className={`flex items-center justify-between gap-4 text-xs border-b pb-3 ${dividerBorder} ${mutedText}`}
          >
            <div className="font-medium">
              <span>
                {quranLang === "en" ? "Surah" : "QS."} {surahDetail.namaLatin}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{surahDetail.tempatTurun || "Mekah"}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">
                {surahDetail.jumlahAyat} {quranLang === "en" ? "Ayahs" : "Ayat"}
              </span>
            </div>
            <div
              className={`mushaf-font text-lg ${
                mushafDark ? "text-[#D6D0C4]" : "text-[#57534E]"
              }`}
            >
              سورة {surahDetail.nama}
            </div>
          </div>

          {/* Ornamental Lauhah / Surah Header Frame */}
          <div
            className={`${
              mushafDark ? "surah-header-frame-dark" : "surah-header-frame"
            } py-6 px-4 sm:px-8 text-center relative`}
          >
            <div className="flex flex-col items-center gap-2">
              <h1 className="mushaf-font text-4xl sm:text-5xl md:text-6xl leading-normal">
                {surahDetail.nama}
              </h1>
              <p
                className={`font-display text-xl sm:text-2xl font-semibold ${
                  mushafDark ? "text-[#E6C78B]" : "text-[#292524]"
                }`}
              >
                {surahDetail.namaLatin} — {surahDetail.arti}
              </p>
              <div className="pt-1 flex items-center justify-center gap-4">
                <button
                  onClick={() => {
                    const firstAyat = surahDetail.ayat[0];
                    if (firstAyat) onToggleAudio(firstAyat);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  {isThisSurahPlaying ? <Pause size={13} /> : <Volume2 size={13} />}
                  <span>
                    {isThisSurahPlaying
                      ? quranLang === "en"
                        ? "Pause Recitation"
                        : "Jeda Tilawah"
                      : quranLang === "en"
                      ? "Play Surah Audio"
                      : "Putar Tilawah Surat"}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Basmalah (for all surahs except Al-Fatihah [1] and At-Taubah [9]) */}
          {viewMode !== "translation" &&
            surahDetail.nomor !== 1 &&
            surahDetail.nomor !== 9 && (
              <div className="text-center py-2">
                <p className="mushaf-font text-3xl sm:text-4xl leading-relaxed">
                  بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
                </p>
              </div>
            )}

          {/* Mode 1: Halaman Mushaf */}
          {viewMode === "mushaf" ? (
            <div className={`mushaf-wrapper mushaf-font ${fontSizeClass}`}>
              {surahDetail.ayat.map((a) => {
                const isAyatActive =
                  playingAudio?.surahNo === surahDetail.nomor &&
                  playingAudio?.ayat === a.nomorAyat;
                const isBookmarked =
                  lastRead?.nomorSurah === surahDetail.nomor &&
                  lastRead?.nomorAyat === a.nomorAyat;

                return (
                  <React.Fragment key={a.nomorAyat}>
                    <span
                      ref={(el) => {
                        ayatRefs.current[a.nomorAyat] = el;
                      }}
                      className={`ayat-text ${isAyatActive ? "ayat-active" : ""}`}
                    >
                      <TajwidText
                        text={a.teksArab}
                        enabled={showTajwid}
                        darkMode={mushafDark}
                        focusedRule={focusedRule}
                        onSelectRule={handleSelectRule}
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleAudio(a);
                        onBookmarkAyat(a.nomorAyat);
                      }}
                      title={`Ayat ${a.nomorAyat} — Klik untuk putar & tandai terakhir dibaca`}
                      aria-label={`Putar dan tandai Ayat ${a.nomorAyat}`}
                      className="ayat-rosette-btn focus-visible:outline-2 focus-visible:outline-[#14532D] rounded-full"
                    >
                      <AyahRosette
                        number={a.nomorAyat}
                        active={isAyatActive}
                        bookmarked={isBookmarked}
                        darkMode={mushafDark}
                      />
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          ) : viewMode === "list" ? (
            /* Mode 2: Ayat & Terjemahan */
            <div className={`divide-y ${mushafDark ? "divide-[#2D342E]" : "divide-[#EAE2CF]"}`}>
              {surahDetail.ayat.map((a) => {
                const isAyatActive =
                  playingAudio?.surahNo === surahDetail.nomor &&
                  playingAudio?.ayat === a.nomorAyat;
                const isBookmarked =
                  lastRead?.nomorSurah === surahDetail.nomor &&
                  lastRead?.nomorAyat === a.nomorAyat;
                const isRead = readSet.has(`${surahDetail.nomor}:${a.nomorAyat}`);

                return (
                  <article
                    key={a.nomorAyat}
                    ref={(el) => {
                      ayatRefs.current[a.nomorAyat] = el;
                    }}
                    className={`py-7 px-3 sm:px-5 rounded-xl transition-colors space-y-5 ${
                      isAyatActive ? (mushafDark ? "bg-[#222923]" : "bg-[#F3ECE0]") : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <AyahRosette
                          number={a.nomorAyat}
                          active={isAyatActive}
                          bookmarked={isBookmarked}
                          darkMode={mushafDark}
                        />
                        <span className={`text-xs font-medium tabular-nums ${mutedText}`}>
                          QS. {surahDetail.namaLatin}: {a.nomorAyat}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() =>
                            onToggleAyatRead(
                              surahDetail.nomor,
                              surahDetail.namaLatin,
                              a.nomorAyat
                            )
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            isRead
                              ? mushafDark
                                ? "bg-[#133325] text-[#6EE7B7]"
                                : "bg-[#ECFDF5] text-[#14532D]"
                              : subtleSurface
                          }`}
                          title="Catat sebagai ayat sudah dibaca hari ini"
                        >
                          <Check size={14} />
                          <span>{isRead ? "Dibaca" : "Tandai Dibaca"}</span>
                        </button>

                        <button
                          onClick={() => onBookmarkAyat(a.nomorAyat)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            isBookmarked
                              ? mushafDark
                                ? "bg-[#382912] text-[#FBBF24]"
                                : "bg-[#FEF3C7] text-[#92400E]"
                              : subtleSurface
                          }`}
                          title="Tandai terakhir dibaca"
                        >
                          <Bookmark size={14} fill={isBookmarked ? "currentColor" : "none"} />
                          <span className="hidden sm:inline">
                            {isBookmarked ? "Terakhir Dibaca" : "Bookmark"}
                          </span>
                        </button>

                        <button
                          onClick={() => onToggleAudio(a)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            isAyatActive && isPlaying
                              ? "bg-[#14532D] text-[#FAF7F0]"
                              : subtleSurface
                          }`}
                          aria-label={isAyatActive && isPlaying ? "Jeda ayat" : "Putar ayat"}
                        >
                          {isAyatActive && isPlaying ? <Pause size={14} /> : <Play size={14} />}
                          <span>{isAyatActive && isPlaying ? "Jeda" : "Putar"}</span>
                        </button>
                      </div>
                    </div>

                    <div className={`mushaf-font text-right ${fontSizeClass}`}>
                      <TajwidText
                        text={a.teksArab}
                        enabled={showTajwid}
                        darkMode={mushafDark}
                        focusedRule={focusedRule}
                        onSelectRule={handleSelectRule}
                      />
                    </div>

                    <div className="space-y-2 max-w-3xl">
                      {a.teksLatin && (
                        <p
                          className={`text-sm font-medium italic leading-relaxed ${
                            mushafDark ? "text-[#6EE7B7]" : "text-[#14532D]"
                          }`}
                        >
                          {stripHtmlTags(a.teksLatin)}
                        </p>
                      )}
                      <p
                        className={`text-[15px] leading-relaxed ${
                          mushafDark ? "text-[#D6D0C4]" : "text-[#44403C]"
                        }`}
                      >
                        {getTranslationText(a)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* Mode 3: Terjemahannya saja */
            <div className={`divide-y ${mushafDark ? "divide-[#2D342E]" : "divide-[#EAE2CF]"}`}>
              {surahDetail.ayat.map((a) => {
                const isAyatActive =
                  playingAudio?.surahNo === surahDetail.nomor &&
                  playingAudio?.ayat === a.nomorAyat;
                const isBookmarked =
                  lastRead?.nomorSurah === surahDetail.nomor &&
                  lastRead?.nomorAyat === a.nomorAyat;
                const isRead = readSet.has(`${surahDetail.nomor}:${a.nomorAyat}`);

                return (
                  <article
                    key={a.nomorAyat}
                    ref={(el) => {
                      ayatRefs.current[a.nomorAyat] = el;
                    }}
                    className={`py-5 px-3 sm:px-5 rounded-xl transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                      isAyatActive ? (mushafDark ? "bg-[#222923]" : "bg-[#F3ECE0]") : ""
                    }`}
                  >
                    <div className="flex items-start gap-4 max-w-3xl">
                      <span
                        className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums shrink-0 mt-0.5 ${
                          isAyatActive
                            ? "bg-[#14532D] text-[#FAF7F0]"
                            : mushafDark
                            ? "bg-[#232924] text-[#E6C78B]"
                            : "bg-[#F3EDE0] text-[#57534E]"
                        }`}
                      >
                        {a.nomorAyat}
                      </span>
                      <div className="space-y-1.5">
                        <p
                          className={`text-[15px] sm:text-base leading-relaxed ${
                            mushafDark ? "text-[#EFE9DA]" : "text-[#1C1917]"
                          }`}
                        >
                          {getTranslationText(a)}
                        </p>
                        {a.teksLatin && (
                          <p className={`text-xs italic ${mutedText}`}>
                            {stripHtmlTags(a.teksLatin)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                      <button
                        onClick={() =>
                          onToggleAyatRead(
                            surahDetail.nomor,
                            surahDetail.namaLatin,
                            a.nomorAyat
                          )
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          isRead
                            ? mushafDark
                              ? "bg-[#133325] text-[#6EE7B7]"
                              : "bg-[#ECFDF5] text-[#14532D]"
                            : subtleSurface
                        }`}
                        title="Tandai sudah dibaca"
                      >
                        <Check size={13} />
                        <span>{isRead ? "Dibaca" : "Catat"}</span>
                      </button>

                      <button
                        onClick={() => onBookmarkAyat(a.nomorAyat)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          isBookmarked
                            ? mushafDark
                              ? "bg-[#382912] text-[#FBBF24]"
                              : "bg-[#FEF3C7] text-[#92400E]"
                            : subtleSurface
                        }`}
                        title="Tandai terakhir dibaca"
                        aria-label="Bookmark ayat"
                      >
                        <Bookmark size={14} fill={isBookmarked ? "currentColor" : "none"} />
                      </button>

                      <button
                        onClick={() => onToggleAudio(a)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          isAyatActive && isPlaying
                            ? "bg-[#14532D] text-[#FAF7F0]"
                            : subtleSurface
                        }`}
                        title={isAyatActive && isPlaying ? "Jeda audio" : "Putar audio"}
                        aria-label="Putar audio ayat"
                      >
                        {isAyatActive && isPlaying ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Mushaf Bottom Surah Navigation */}
          <div className={`pt-6 border-t flex items-center justify-between gap-4 ${dividerBorder}`}>
            {surahDetail.suratSebelumnya ? (
              <button
                onClick={() => {
                  if (surahDetail.suratSebelumnya) {
                    onNavigateSurah(surahDetail.suratSebelumnya.nomor);
                  }
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${subtleSurface}`}
              >
                <ArrowLeft size={15} />
                <span>{surahDetail.suratSebelumnya.namaLatin}</span>
              </button>
            ) : (
              <div />
            )}

            <span className={`text-xs tabular-nums hidden sm:inline ${mutedText}`}>
              {quranLang === "en"
                ? `Surah ${surahDetail.nomor} of 114`
                : `Surat ke-${surahDetail.nomor} dari 114`}
            </span>

            {surahDetail.suratSelanjutnya ? (
              <button
                onClick={() => {
                  if (surahDetail.suratSelanjutnya) {
                    onNavigateSurah(surahDetail.suratSelanjutnya.nomor);
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-xs font-semibold text-[#FAF7F0] transition-colors cursor-pointer"
              >
                <span>{surahDetail.suratSelanjutnya.namaLatin}</span>
                <ArrowRight size={15} />
              </button>
            ) : (
              <div />
            )}
          </div>
        </div>
      </div>

      {/* Slide-over Panduan Tajwid Drawer */}
      {showTajwidDrawer && (
        <div
          className="fixed inset-0 z-70 bg-black/45 backdrop-blur-[2px] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Hukum Bacaan Tajwid"
          onClick={() => setShowTajwidDrawer(false)}
        >
          <div
            className="w-full max-w-3xl bg-[#FAF7F0] text-[#1C1917] h-full overflow-y-auto p-6 sm:p-8 shadow-2xl border-l border-[#DFD5C0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5DEC9]">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E]">
                Referensi Cepat di Mushaf
              </span>
              <button
                onClick={() => setShowTajwidDrawer(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EDE0] hover:bg-[#EAE1CE] text-xs font-semibold text-[#1C1917] cursor-pointer"
              >
                <X size={15} />
                <span>Tutup</span>
              </button>
            </div>
            <TajwidGuideSection compact highlightedRule={inspectedRule} />
          </div>
        </div>
      )}
    </div>
  );
}
