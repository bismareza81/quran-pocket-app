"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Hash,
  Info,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import {
  Ayat,
  AyatBookmark,
  MUHAMMAD_TAHA_SURAHS,
  QARI_OPTIONS,
  QariCode,
  QuranLang,
  SurahDetail,
} from "@/lib/types";
import {
  collectSurahTajwidCounts,
  TAJWID_RULE_LIST,
  TAJWID_RULES,
  TajwidRuleId,
  toArabicNumerals,
} from "@/lib/tajwid";
import { getLocalDateKey, TilawahProgressState } from "@/lib/tilawah";
import { MushafTheme, ReaderSettings } from "@/lib/readerSettings";
import { findJuzForAyat } from "@/lib/juz";
import TajwidText from "./TajwidText";
import TajwidGuideSection from "./TajwidGuideSection";
import TafsirDrawer from "./TafsirDrawer";

export type MushafViewMode = "mushaf" | "list" | "translation";

interface MushafReaderProps {
  surahDetail: SurahDetail;
  viewMode: MushafViewMode;
  setViewMode: (m: MushafViewMode) => void;
  quranLang: QuranLang;
  onChangeLang: (lang: QuranLang) => void;
  readerSettings: ReaderSettings;
  onUpdateReaderSettings: (next: ReaderSettings) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  rangeLoop: { startAyat: number; endAyat: number; active: boolean; surahNo: number } | null;
  onSetRangeLoop: (
    cfg: { startAyat: number; endAyat: number; active: boolean; surahNo: number } | null
  ) => void;
  onPlayAyatNo: (ayatNo: number) => void;
  selectedQari: QariCode;
  setSelectedQari: (q: QariCode) => void;
  playingAudio: { ayat: number; url: string; surahNo: number; isFullSurah?: boolean } | null;
  isPlaying: boolean;
  onToggleAudio: (ayat: Ayat) => void;
  onPlayFullSurah: () => void;
  onBookmarkAyat: (ayatNo: number) => void;
  lastRead: { nomorSurah: number; namaSurah: string; nomorAyat: number } | null;
  savedBookmarks: AyatBookmark[];
  onToggleSavedBookmark: (ayat: Ayat) => void;
  onOpenBookmarksDrawer: () => void;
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
      : "#C8A45E"
    : active
    ? "#14532D"
    : bookmarked
    ? "#B45309"
    : "#A68246";

  const outerFill = darkMode
    ? active
      ? "#113324"
      : bookmarked
      ? "#3B2B11"
      : "#1A1E1B"
    : active
    ? "#ECFDF5"
    : bookmarked
    ? "#FEF3C7"
    : "#FAF4E6";

  const innerFill = darkMode ? "#0D0F0E" : "#FCF9F2";
  const textColor = darkMode
    ? active
      ? "text-[#6EE7B7]"
      : "text-[#F2ECE0]"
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
  readerSettings,
  onUpdateReaderSettings,
  focusMode,
  onToggleFocusMode,
  rangeLoop,
  onSetRangeLoop,
  onPlayAyatNo,
  selectedQari,
  setSelectedQari,
  playingAudio,
  isPlaying,
  onToggleAudio,
  onPlayFullSurah,
  onBookmarkAyat,
  lastRead,
  savedBookmarks,
  onToggleSavedBookmark,
  onOpenBookmarksDrawer,
  tilawahProgress,
  onToggleAyatRead,
  onMarkSurahRead,
  onBack,
  onNavigateSurah,
  ayatRefs,
}: MushafReaderProps) {
  const showTajwid = readerSettings.showTajwid;
  const mushafTheme = readerSettings.theme;
  const mushafDark = mushafTheme === "dark" || mushafTheme === "oled";

  const [focusedRule, setFocusedRule] = useState<TajwidRuleId | null>(null);
  const [inspectedRule, setInspectedRule] = useState<TajwidRuleId | null>(null);
  const [showTajwidDrawer, setShowTajwidDrawer] = useState<boolean>(false);
  const [showDisplayPanel, setShowDisplayPanel] = useState<boolean>(false);
  const [showHafalanPanel, setShowHafalanPanel] = useState<boolean>(false);
  const [hafalanMode, setHafalanMode] = useState<boolean>(false);
  const [revealedAyatNos, setRevealedAyatNos] = useState<Record<number, boolean>>({});
  const [loopStartInput, setLoopStartInput] = useState<string>("1");
  const [loopEndInput, setLoopEndInput] = useState<string>(
    String(Math.min(5, surahDetail.jumlahAyat))
  );
  const [tafsirTargetAyat, setTafsirTargetAyat] = useState<number | null>(null);
  const [showTafsirDrawer, setShowTafsirDrawer] = useState<boolean>(false);
  const [selectedMushafAyat, setSelectedMushafAyat] = useState<number | null>(null);
  const [copiedAyatNo, setCopiedAyatNo] = useState<number | null>(null);
  const [showJumpMenu, setShowJumpMenu] = useState<boolean>(false);
  const [jumpAyatInput, setJumpAyatInput] = useState<string>("");

  const savedBookmarkSet = useMemo(
    () => new Set(savedBookmarks.map((b) => `${b.surahNo}:${b.ayatNo}`)),
    [savedBookmarks]
  );

  const openTafsir = (ayatNo: number | null) => {
    setTafsirTargetAyat(ayatNo);
    setShowTafsirDrawer(true);
  };

  const buildShareText = (a: Ayat) => {
    const tr = quranLang === "en" ? a.teksEnglish || a.teksIndonesia : a.teksIndonesia || a.teksEnglish;
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/?surah=${surahDetail.nomor}&ayat=${a.nomorAyat}`
        : "";
    return `${a.teksArab}\n\n"${tr || ""}"\n(QS. ${surahDetail.namaLatin}: ${a.nomorAyat})${
      shareUrl ? `\n${shareUrl}` : ""
    }`;
  };

  const handleCopyAyat = async (a: Ayat) => {
    try {
      await navigator.clipboard.writeText(buildShareText(a));
      setCopiedAyatNo(a.nomorAyat);
      setTimeout(() => setCopiedAyatNo((c) => (c === a.nomorAyat ? null : c)), 1800);
    } catch {}
  };

  const handleShareAyat = async (a: Ayat) => {
    const text = buildShareText(a);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `QS. ${surahDetail.namaLatin}: ${a.nomorAyat}`,
          text,
        });
        return;
      } catch {
        // Fallback ke clipboard jika dibatalkan atau gagal
      }
    }
    handleCopyAyat(a);
  };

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

  const arabicTypographyStyle: React.CSSProperties = {
    fontSize: `${readerSettings.arabicSize}px`,
    lineHeight: readerSettings.arabicSize >= 40 ? 2.6 : 2.45,
  };

  const translationTypographyStyle: React.CSSProperties = {
    fontSize: `${readerSettings.translationSize}px`,
  };

  const currentJuz = findJuzForAyat(surahDetail.nomor, 1);

  const toggleRevealAyat = (ayatNo: number) => {
    setRevealedAyatNos((prev) => ({ ...prev, [ayatNo]: !prev[ayatNo] }));
  };

  const handleApplyRangeLoop = (e: React.FormEvent) => {
    e.preventDefault();
    const s = Math.max(1, Math.min(surahDetail.jumlahAyat, parseInt(loopStartInput, 10) || 1));
    const endRaw = parseInt(loopEndInput, 10) || s;
    const end = Math.max(s, Math.min(surahDetail.jumlahAyat, endRaw));
    setLoopStartInput(String(s));
    setLoopEndInput(String(end));
    onSetRangeLoop({
      surahNo: surahDetail.nomor,
      startAyat: s,
      endAyat: end,
      active: true,
    });
    onPlayAyatNo(s);
    scrollToAyat(s);
  };

  const isLoopActiveForSurah =
    !!rangeLoop?.active && rangeLoop.surahNo === surahDetail.nomor;

  const inspectedInfo = inspectedRule ? TAJWID_RULES[inspectedRule] : null;
  const isThisFullSurahPlaying =
    playingAudio?.surahNo === surahDetail.nomor &&
    !!playingAudio?.isFullSurah &&
    isPlaying;
  const selectedAyatObj = selectedMushafAyat
    ? surahDetail.ayat.find((a) => a.nomorAyat === selectedMushafAyat) ?? null
    : null;

  // Theme tokens: Light / Sepia / Dark / OLED (high-readability, glare-free)
  const wrapperShell =
    mushafTheme === "oled"
      ? "bg-[#000000] text-[#F0EBE1] rounded-3xl p-4 sm:p-6 md:p-8 border border-[#2C332E]"
      : mushafTheme === "dark"
      ? "bg-[#111412] text-[#EFE9DA] rounded-3xl p-4 sm:p-6 md:p-8 border border-[#2B302C]"
      : mushafTheme === "sepia"
      ? "bg-[#ECE1C8] text-[#2C2112] rounded-3xl p-4 sm:p-6 md:p-8 border border-[#D4BF94]"
      : "";

  const panelSurface =
    mushafTheme === "oled"
      ? "bg-[#0D0F0E] border-[#2F3732] text-[#F0EBE1]"
      : mushafTheme === "dark"
      ? "bg-[#191E1A] border-[#313832] text-[#EFE9DA]"
      : mushafTheme === "sepia"
      ? "bg-[#F4EBD6] border-[#D4BF94] text-[#2C2112]"
      : "bg-[#FCF9F2] border-[#E5DEC9] text-[#1C1917]";

  const subtleSurface =
    mushafTheme === "oled"
      ? "bg-[#161A18] text-[#E2DCD0] border border-[#2A312C] hover:bg-[#1F2521]"
      : mushafTheme === "dark"
      ? "bg-[#232924] text-[#D6D0C4] hover:bg-[#2C342E]"
      : mushafTheme === "sepia"
      ? "bg-[#E7DAC0] text-[#3B2E1A] hover:bg-[#DECDB0]"
      : "bg-[#F3EDE0] text-[#44403C] hover:bg-[#EAE1CE]";

  const segmentedSurface =
    mushafTheme === "oled"
      ? "bg-[#141715] border border-[#2A312C]"
      : mushafTheme === "dark"
      ? "bg-[#232924]"
      : mushafTheme === "sepia"
      ? "bg-[#E4D5B8]"
      : "bg-[#EFE8D6]";

  const segmentedActive = mushafDark
    ? "bg-[#14532D] text-[#FAF7F0]"
    : mushafTheme === "sepia"
    ? "bg-[#FBF5E8] text-[#14532D] shadow-xs"
    : "bg-[#FCF9F2] text-[#14532D] shadow-xs";

  const segmentedInactive =
    mushafTheme === "oled"
      ? "text-[#B8B2A6] hover:text-[#F0EBE1]"
      : mushafDark
      ? "text-[#A8A29E] hover:text-[#EFE9DA]"
      : mushafTheme === "sepia"
      ? "text-[#634E30] hover:text-[#2C2112]"
      : "text-[#57534E] hover:text-[#1C1917]";

  const mutedText =
    mushafTheme === "oled"
      ? "text-[#B8B2A6]"
      : mushafDark
      ? "text-[#A8A29E]"
      : mushafTheme === "sepia"
      ? "text-[#6B5434]"
      : "text-[#78716C]";

  const dividerBorder =
    mushafTheme === "oled"
      ? "border-[#2A312C]"
      : mushafTheme === "dark"
      ? "border-[#2D342E]"
      : mushafTheme === "sepia"
      ? "border-[#D6C39B]"
      : "border-[#E7DEC8]";

  const pageFrameClass =
    mushafTheme === "oled"
      ? "mushaf-page-frame-oled"
      : mushafTheme === "dark"
      ? "mushaf-page-frame-dark"
      : mushafTheme === "sepia"
      ? "mushaf-page-frame-sepia"
      : "mushaf-page-frame";

  const surahHeaderClass =
    mushafTheme === "oled"
      ? "surah-header-frame-oled"
      : mushafTheme === "dark"
      ? "surah-header-frame-dark"
      : mushafTheme === "sepia"
      ? "surah-header-frame-sepia"
      : "surah-header-frame";

  const getTranslationText = (a: Ayat) => {
    if (quranLang === "en") return a.teksEnglish || a.teksIndonesia || "";
    return a.teksIndonesia || a.teksEnglish || "";
  };

  return (
    <div
      className={
        focusMode
          ? `fixed inset-0 z-55 overflow-y-auto px-3 sm:px-6 py-4 ${
              mushafTheme === "oled"
                ? "bg-[#000000]"
                : mushafTheme === "dark"
                ? "bg-[#101311]"
                : mushafTheme === "sepia"
                ? "bg-[#E8DABC]"
                : "bg-[#FAF7F0]"
            }`
          : "max-w-5xl mx-auto px-4 sm:px-6 py-6 md:py-10"
      }
    >
      <div
        className={`${focusMode ? "max-w-5xl mx-auto pb-28" : ""} space-y-5 transition-colors duration-200 ${wrapperShell}`}
      >
        {/* Minimal floating exit bar when Focus Mode is on */}
        {focusMode && (
          <div className="flex items-center justify-between gap-3 px-1">
            <span className={`text-xs font-semibold ${mutedText}`}>
              Mode Fokus · QS. {surahDetail.namaLatin} · Juz {currentJuz.juz}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDisplayPanel((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${subtleSurface}`}
              >
                <SlidersHorizontal size={13} />
                <span>Tampilan</span>
              </button>
              <button
                type="button"
                onClick={onToggleFocusMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold cursor-pointer"
              >
                <Minimize2 size={13} />
                <span>Keluar Fokus</span>
              </button>
            </div>
          </div>
        )}

        {/* Mushaf Reader Workspace Toolbar */}
        <div
          className={`border rounded-2xl p-3 sm:p-4 flex flex-col gap-3 ${
            focusMode && !showDisplayPanel ? "hidden" : ""
          } ${panelSurface}`}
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

              {/* Tampilan (Theme, Font Sliders, Toggles) */}
              <button
                type="button"
                onClick={() => {
                  setShowDisplayPanel((v) => !v);
                  setShowHafalanPanel(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showDisplayPanel ? "bg-[#14532D] text-[#FAF7F0]" : subtleSurface
                }`}
              >
                <SlidersHorizontal size={14} />
                <span>Tampilan</span>
              </button>

              {/* Hafalan & Loop A-B */}
              <button
                type="button"
                onClick={() => {
                  setShowHafalanPanel((v) => !v);
                  setShowDisplayPanel(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  hafalanMode || isLoopActiveForSurah || showHafalanPanel
                    ? "bg-[#B08840] text-white"
                    : subtleSurface
                }`}
              >
                <Repeat size={14} />
                <span>Hafalan</span>
              </button>

              {/* Focus Mode */}
              <button
                type="button"
                onClick={onToggleFocusMode}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${subtleSurface}`}
                title="Mode Fokus Bacaan"
              >
                <Maximize2 size={14} />
                <span className="hidden sm:inline">Fokus</span>
              </button>

              <button
                onClick={() => openTafsir(null)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${subtleSurface}`}
              >
                <FileText size={14} className={mushafDark ? "text-[#E6C78B]" : "text-[#8C6A2E]"} />
                <span>Tafsir Kemenag</span>
              </button>

              <button
                onClick={onOpenBookmarksDrawer}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${subtleSurface}`}
                title="Lihat penanda ayat tersimpan"
              >
                <Bookmark size={14} className={mushafDark ? "text-[#E6C78B]" : "text-[#14532D]"} />
                <span className="tabular-nums">Penanda ({savedBookmarks.length})</span>
              </button>

              <button
                onClick={() => setShowTajwidDrawer(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${subtleSurface}`}
              >
                <BookOpen size={14} className={mushafDark ? "text-[#E6C78B]" : "text-[#8C6A2E]"} />
                <span>Tajwid</span>
              </button>

              <select
                aria-label="Pilih Qari"
                value={selectedQari}
                onChange={(e) => setSelectedQari(e.target.value as QariCode)}
                className={`border rounded-lg px-2.5 py-2 text-xs font-medium outline-none focus:border-[#14532D] cursor-pointer ${
                  mushafDark
                    ? "bg-[#232924] border-[#39413A] text-[#EFE9DA]"
                    : mushafTheme === "sepia"
                    ? "bg-[#E7DAC0] border-[#CDB68B] text-[#2C2112]"
                    : "bg-[#F3EDE0] border-[#DFD5C0] text-[#1C1917]"
                }`}
              >
                {QARI_OPTIONS.map((q) => (
                  <option key={q.code} value={q.code}>
                    Qari: {q.name}
                  </option>
                ))}
              </select>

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

          {selectedQari === "07" && (
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs border ${
                mushafDark
                  ? "bg-[#1A241E] border-[#2E4235] text-[#D8E5DC]"
                  : mushafTheme === "sepia"
                  ? "bg-[#EFE3CA] border-[#D5BF93] text-[#4A3B23]"
                  : "bg-[#F3EDE0] border-[#DFD5C0] text-[#44403C]"
              }`}
            >
              <Info size={14} className={mushafDark ? "text-[#E6C78B] shrink-0" : "text-[#8C6A2E] shrink-0"} />
              <span>
                {MUHAMMAD_TAHA_SURAHS.has(surahDetail.nomor)
                  ? "Muhammad Taha Al-Junaid tersedia sebagai rekaman per surat penuh."
                  : "Muhammad Taha Al-Junaid mencakup 65 surat pilihan (termasuk Al-Fatihah, Al-Baqarah, Al-Kahf, Juz 29 & 30). Surat ini otomatis diputar dengan Misyari Rasyid Al-Afasi."}
              </span>
            </div>
          )}

          {/* Collapsible Display & Typography Panel */}
          {showDisplayPanel && (
            <div className={`pt-3 border-t grid grid-cols-1 md:grid-cols-3 gap-5 text-xs ${dividerBorder}`}>
              {/* Themes */}
              <div className="space-y-2">
                <p className="font-semibold">Tema Bacaan Mushaf</p>
                <div className={`grid grid-cols-4 p-1 rounded-lg gap-1 ${segmentedSurface}`}>
                  {(
                    [
                      { id: "light", label: "Terang" },
                      { id: "sepia", label: "Sepia" },
                      { id: "dark", label: "Gelap" },
                      { id: "oled", label: "OLED" },
                    ] as { id: MushafTheme; label: string }[]
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onUpdateReaderSettings({ ...readerSettings, theme: t.id })}
                      className={`py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                        mushafTheme === t.id ? segmentedActive : segmentedInactive
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Sliders */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="arabic-size-slider" className="font-semibold whitespace-nowrap">
                    Teks Arab ({readerSettings.arabicSize}px)
                  </label>
                  <input
                    id="arabic-size-slider"
                    type="range"
                    min={22}
                    max={50}
                    step={1}
                    value={readerSettings.arabicSize}
                    onChange={(e) =>
                      onUpdateReaderSettings({
                        ...readerSettings,
                        arabicSize: Number(e.target.value),
                      })
                    }
                    className="w-32 accent-[#14532D] cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="trans-size-slider" className="font-semibold whitespace-nowrap">
                    Terjemahan ({readerSettings.translationSize}px)
                  </label>
                  <input
                    id="trans-size-slider"
                    type="range"
                    min={12}
                    max={22}
                    step={1}
                    value={readerSettings.translationSize}
                    onChange={(e) =>
                      onUpdateReaderSettings({
                        ...readerSettings,
                        translationSize: Number(e.target.value),
                      })
                    }
                    className="w-32 accent-[#14532D] cursor-pointer"
                  />
                </div>
              </div>

              {/* Independent Toggles */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateReaderSettings({ ...readerSettings, showTajwid: !showTajwid });
                    if (showTajwid) {
                      setFocusedRule(null);
                      setInspectedRule(null);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    showTajwid ? "bg-[#14532D] text-[#FAF7F0]" : subtleSurface
                  }`}
                >
                  <Sparkles size={13} />
                  <span>Tajwid {showTajwid ? "Aktif" : "Mati"}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateReaderSettings({
                      ...readerSettings,
                      showLatin: !readerSettings.showLatin,
                    })
                  }
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    readerSettings.showLatin ? "bg-[#14532D] text-[#FAF7F0]" : subtleSurface
                  }`}
                >
                  Latin {readerSettings.showLatin ? "Tampil" : "Sembunyi"}
                </button>
                {viewMode === "list" && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateReaderSettings({
                        ...readerSettings,
                        showTranslationInList: !readerSettings.showTranslationInList,
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                      readerSettings.showTranslationInList
                        ? "bg-[#14532D] text-[#FAF7F0]"
                        : subtleSurface
                    }`}
                  >
                    Arti {readerSettings.showTranslationInList ? "Tampil" : "Sembunyi"}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Collapsible Hafalan / Murajaah Panel */}
          {showHafalanPanel && (
            <div className={`pt-3 border-t flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs ${dividerBorder}`}>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHafalanMode((v) => !v);
                    setRevealedAyatNos({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold cursor-pointer ${
                    hafalanMode ? "bg-[#B08840] text-white" : subtleSurface
                  }`}
                >
                  {hafalanMode ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>
                    {hafalanMode ? "Mode Hafalan Aktif" : "Aktifkan Hide & Reveal"}
                  </span>
                </button>
                {hafalanMode && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const all: Record<number, boolean> = {};
                        for (const a of surahDetail.ayat) all[a.nomorAyat] = true;
                        setRevealedAyatNos(all);
                      }}
                      className={`px-3 py-2 rounded-lg font-semibold cursor-pointer ${subtleSurface}`}
                    >
                      Buka Semua
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevealedAyatNos({})}
                      className={`px-3 py-2 rounded-lg font-semibold cursor-pointer ${subtleSurface}`}
                    >
                      Tutup Semua
                    </button>
                  </>
                )}
              </div>

              <form onSubmit={handleApplyRangeLoop} className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">Loop Audio Ayat:</span>
                <input
                  type="number"
                  min={1}
                  max={surahDetail.jumlahAyat}
                  value={loopStartInput}
                  onChange={(e) => setLoopStartInput(e.target.value)}
                  aria-label="Ayat mulai loop"
                  className={`w-16 border rounded-lg px-2 py-1.5 text-center font-semibold tabular-nums outline-none focus:border-[#14532D] ${
                    mushafDark
                      ? "bg-[#141815] border-[#39413A] text-[#EFE9DA]"
                      : "bg-[#FAF7F0] border-[#DFD5C0] text-[#1C1917]"
                  }`}
                />
                <span>s/d</span>
                <input
                  type="number"
                  min={1}
                  max={surahDetail.jumlahAyat}
                  value={loopEndInput}
                  onChange={(e) => setLoopEndInput(e.target.value)}
                  aria-label="Ayat akhir loop"
                  className={`w-16 border rounded-lg px-2 py-1.5 text-center font-semibold tabular-nums outline-none focus:border-[#14532D] ${
                    mushafDark
                      ? "bg-[#141815] border-[#39413A] text-[#EFE9DA]"
                      : "bg-[#FAF7F0] border-[#DFD5C0] text-[#1C1917]"
                  }`}
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#14532D] text-[#FAF7F0] font-semibold cursor-pointer"
                >
                  <Repeat size={13} />
                  <span>{isLoopActiveForSurah ? "Perbarui Loop" : "Mulai Loop"}</span>
                </button>
                {isLoopActiveForSurah && (
                  <button
                    type="button"
                    onClick={() => onSetRangeLoop(null)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#7F1D1D]/15 text-[#991B1B] dark:text-[#FCA5A5] font-semibold cursor-pointer"
                  >
                    Matikan
                  </button>
                )}
              </form>
            </div>
          )}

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
          className={`${pageFrameClass} rounded-2xl px-5 py-7 sm:px-10 sm:py-10 md:px-14 md:py-12 space-y-8 transition-colors duration-200`}
        >
          {/* Mushaf Top Running Header */}
          <div
            className={`flex items-center justify-between gap-4 text-xs border-b pb-3 ${dividerBorder} ${mutedText}`}
          >
            <div className="font-medium">
              <span className={`font-semibold ${mushafDark ? "text-[#E6C78B]" : "text-[#8C6A2E]"}`}>
                Juz {currentJuz.juz}
              </span>
              <span aria-hidden="true"> · </span>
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
            className={`${surahHeaderClass} py-6 px-4 sm:px-8 text-center relative`}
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
              <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={onPlayFullSurah}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isThisFullSurahPlaying ? <Pause size={13} /> : <Volume2 size={13} />}
                  <span>
                    {isThisFullSurahPlaying
                      ? quranLang === "en"
                        ? "Pause Full Surah"
                        : "Jeda Surat Penuh"
                      : quranLang === "en"
                      ? "Play Full Surah"
                      : "Putar Surat Penuh"}
                  </span>
                </button>
                <button
                  onClick={() => openTafsir(null)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${subtleSurface}`}
                >
                  <FileText size={13} />
                  <span>{quranLang === "en" ? "Read Tafsir" : "Baca Tafsir"}</span>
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
            <div className="space-y-5">
              {selectedAyatObj && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl border text-xs ${
                    mushafDark
                      ? "bg-[#202621] border-[#38413A] text-[#EFE9DA]"
                      : "bg-[#F5EFE2] border-[#E2D6BC] text-[#1C1917]"
                  }`}
                >
                  <span className="font-semibold tabular-nums">
                    Ayat {selectedAyatObj.nomorAyat} dipilih
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleAudio(selectedAyatObj)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#14532D] text-[#FAF7F0] font-semibold cursor-pointer"
                    >
                      {playingAudio?.surahNo === surahDetail.nomor &&
                      playingAudio?.ayat === selectedAyatObj.nomorAyat &&
                      isPlaying ? (
                        <Pause size={12} />
                      ) : (
                        <Play size={12} />
                      )}
                      <span>Putar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openTafsir(selectedAyatObj.nomorAyat)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium cursor-pointer ${subtleSurface}`}
                    >
                      <FileText size={12} />
                      <span>Tafsir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSavedBookmark(selectedAyatObj)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium cursor-pointer ${
                        savedBookmarkSet.has(`${surahDetail.nomor}:${selectedAyatObj.nomorAyat}`)
                          ? mushafDark
                            ? "bg-[#382912] text-[#FBBF24]"
                            : "bg-[#FEF3C7] text-[#92400E]"
                          : subtleSurface
                      }`}
                    >
                      <Bookmark
                        size={12}
                        fill={
                          savedBookmarkSet.has(`${surahDetail.nomor}:${selectedAyatObj.nomorAyat}`)
                            ? "currentColor"
                            : "none"
                        }
                      />
                      <span>
                        {savedBookmarkSet.has(`${surahDetail.nomor}:${selectedAyatObj.nomorAyat}`)
                          ? "Tersimpan"
                          : "Simpan"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareAyat(selectedAyatObj)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium cursor-pointer ${subtleSurface}`}
                    >
                      {copiedAyatNo === selectedAyatObj.nomorAyat ? (
                        <Check size={12} />
                      ) : (
                        <Share2 size={12} />
                      )}
                      <span>
                        {copiedAyatNo === selectedAyatObj.nomorAyat ? "Tersalin" : "Bagikan"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onToggleAyatRead(
                          surahDetail.nomor,
                          surahDetail.namaLatin,
                          selectedAyatObj.nomorAyat
                        )
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium cursor-pointer ${
                        readSet.has(`${surahDetail.nomor}:${selectedAyatObj.nomorAyat}`)
                          ? mushafDark
                            ? "bg-[#133325] text-[#6EE7B7]"
                            : "bg-[#ECFDF5] text-[#14532D]"
                          : subtleSurface
                      }`}
                    >
                      <Check size={12} />
                      <span>
                        {readSet.has(`${surahDetail.nomor}:${selectedAyatObj.nomorAyat}`)
                          ? "Dibaca"
                          : "Catat"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMushafAyat(null)}
                      className={`p-1 cursor-pointer ${mutedText}`}
                      aria-label="Tutup aksi ayat"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              )}

              <div className="mushaf-wrapper mushaf-font" style={arabicTypographyStyle}>
                {surahDetail.ayat.map((a) => {
                  const isAyatActive =
                    playingAudio?.surahNo === surahDetail.nomor &&
                    playingAudio?.ayat === a.nomorAyat;
                  const isBookmarked =
                    (lastRead?.nomorSurah === surahDetail.nomor &&
                      lastRead?.nomorAyat === a.nomorAyat) ||
                    savedBookmarkSet.has(`${surahDetail.nomor}:${a.nomorAyat}`);
                  const isHidden = hafalanMode && !revealedAyatNos[a.nomorAyat];

                  return (
                    <React.Fragment key={a.nomorAyat}>
                      <span
                        ref={(el) => {
                          ayatRefs.current[a.nomorAyat] = el;
                        }}
                        onClick={hafalanMode ? () => toggleRevealAyat(a.nomorAyat) : undefined}
                        title={
                          hafalanMode
                            ? isHidden
                              ? "Ketuk untuk menampilkan ayat"
                              : "Ketuk untuk menyembunyikan lagi"
                            : undefined
                        }
                        className={`ayat-text ${
                          isAyatActive || selectedMushafAyat === a.nomorAyat
                            ? mushafTheme === "oled"
                              ? "ayat-active-oled"
                              : "ayat-active"
                            : ""
                        } ${
                          isHidden
                            ? "blur-[8px] opacity-55 select-none cursor-pointer hover:opacity-80"
                            : hafalanMode
                            ? "cursor-pointer"
                            : ""
                        }`}
                      >
                        <TajwidText
                          text={a.teksArab}
                          enabled={showTajwid && !isHidden}
                          darkMode={mushafDark}
                          focusedRule={focusedRule}
                          onSelectRule={handleSelectRule}
                        />
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMushafAyat(a.nomorAyat);
                          onBookmarkAyat(a.nomorAyat);
                        }}
                        title={`Ayat ${a.nomorAyat} — Klik untuk membuka aksi ayat & tandai terakhir dibaca`}
                        aria-label={`Pilih Ayat ${a.nomorAyat}`}
                        className="ayat-rosette-btn focus-visible:outline-2 focus-visible:outline-[#14532D] rounded-full"
                      >
                        <AyahRosette
                          number={a.nomorAyat}
                          active={isAyatActive || selectedMushafAyat === a.nomorAyat}
                          bookmarked={isBookmarked}
                          darkMode={mushafDark}
                        />
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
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

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() =>
                            onToggleAyatRead(
                              surahDetail.nomor,
                              surahDetail.namaLatin,
                              a.nomorAyat
                            )
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            isRead
                              ? mushafDark
                                ? "bg-[#133325] text-[#6EE7B7]"
                                : "bg-[#ECFDF5] text-[#14532D]"
                              : subtleSurface
                          }`}
                          title="Catat sebagai ayat sudah dibaca hari ini"
                        >
                          <Check size={13} />
                          <span>{isRead ? "Dibaca" : "Catat"}</span>
                        </button>

                        <button
                          onClick={() => openTafsir(a.nomorAyat)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${subtleSurface}`}
                          title="Baca Tafsir Kemenag ayat ini"
                        >
                          <FileText size={13} />
                          <span className="hidden sm:inline">Tafsir</span>
                        </button>

                        <button
                          onClick={() => {
                            onBookmarkAyat(a.nomorAyat);
                            onToggleSavedBookmark(a);
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            savedBookmarkSet.has(`${surahDetail.nomor}:${a.nomorAyat}`) || isBookmarked
                              ? mushafDark
                                ? "bg-[#382912] text-[#FBBF24]"
                                : "bg-[#FEF3C7] text-[#92400E]"
                              : subtleSurface
                          }`}
                          title="Simpan penanda ayat"
                        >
                          <Bookmark
                            size={13}
                            fill={
                              savedBookmarkSet.has(`${surahDetail.nomor}:${a.nomorAyat}`) ||
                              isBookmarked
                                ? "currentColor"
                                : "none"
                            }
                          />
                          <span className="hidden sm:inline">
                            {savedBookmarkSet.has(`${surahDetail.nomor}:${a.nomorAyat}`)
                              ? "Tersimpan"
                              : "Simpan"}
                          </span>
                        </button>

                        <button
                          onClick={() => handleCopyAyat(a)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${subtleSurface}`}
                          title="Salin ayat"
                          aria-label="Salin ayat"
                        >
                          {copiedAyatNo === a.nomorAyat ? (
                            <Check size={13} className="text-[#14532D] dark:text-[#6EE7B7]" />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>

                        <button
                          onClick={() => handleShareAyat(a)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${subtleSurface}`}
                          title="Bagikan ayat"
                          aria-label="Bagikan ayat"
                        >
                          <Share2 size={13} />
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
                          {isAyatActive && isPlaying ? <Pause size={13} /> : <Play size={13} />}
                          <span>{isAyatActive && isPlaying ? "Jeda" : "Putar"}</span>
                        </button>
                      </div>
                    </div>

                    <div
                      onClick={hafalanMode ? () => toggleRevealAyat(a.nomorAyat) : undefined}
                      className={`mushaf-font text-right transition-all ${
                        hafalanMode && !revealedAyatNos[a.nomorAyat]
                          ? "blur-[8px] opacity-55 select-none cursor-pointer hover:opacity-80"
                          : hafalanMode
                          ? "cursor-pointer"
                          : ""
                      }`}
                      style={arabicTypographyStyle}
                    >
                      <TajwidText
                        text={a.teksArab}
                        enabled={showTajwid && !(hafalanMode && !revealedAyatNos[a.nomorAyat])}
                        darkMode={mushafDark}
                        focusedRule={focusedRule}
                        onSelectRule={handleSelectRule}
                      />
                    </div>

                    {(readerSettings.showLatin || readerSettings.showTranslationInList) && (
                      <div className="space-y-2 max-w-3xl">
                        {readerSettings.showLatin && a.teksLatin && (
                          <p
                            className={`text-sm font-medium italic leading-relaxed ${
                              mushafDark ? "text-[#6EE7B7]" : "text-[#14532D]"
                            }`}
                          >
                            {stripHtmlTags(a.teksLatin)}
                          </p>
                        )}
                        {readerSettings.showTranslationInList && (
                          <p
                            className={`leading-relaxed ${
                              mushafDark ? "text-[#D6D0C4]" : "text-[#44403C]"
                            }`}
                            style={translationTypographyStyle}
                          >
                            {getTranslationText(a)}
                          </p>
                        )}
                      </div>
                    )}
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
                          className={`leading-relaxed ${
                            mushafDark ? "text-[#EFE9DA]" : "text-[#1C1917]"
                          }`}
                          style={translationTypographyStyle}
                        >
                          {getTranslationText(a)}
                        </p>
                        {readerSettings.showLatin && a.teksLatin && (
                          <p className={`text-xs italic ${mutedText}`}>
                            {stripHtmlTags(a.teksLatin)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-start">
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
                        onClick={() => openTafsir(a.nomorAyat)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${subtleSurface}`}
                        title="Baca Tafsir Kemenag"
                        aria-label="Baca tafsir ayat"
                      >
                        <FileText size={14} />
                      </button>

                      <button
                        onClick={() => {
                          onBookmarkAyat(a.nomorAyat);
                          onToggleSavedBookmark(a);
                        }}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          savedBookmarkSet.has(`${surahDetail.nomor}:${a.nomorAyat}`) || isBookmarked
                            ? mushafDark
                              ? "bg-[#382912] text-[#FBBF24]"
                              : "bg-[#FEF3C7] text-[#92400E]"
                            : subtleSurface
                        }`}
                        title="Simpan penanda ayat"
                        aria-label="Bookmark ayat"
                      >
                        <Bookmark
                          size={14}
                          fill={
                            savedBookmarkSet.has(`${surahDetail.nomor}:${a.nomorAyat}`) ||
                            isBookmarked
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                      <button
                        onClick={() => handleShareAyat(a)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${subtleSurface}`}
                        title="Bagikan atau salin ayat"
                        aria-label="Bagikan ayat"
                      >
                        {copiedAyatNo === a.nomorAyat ? <Check size={14} /> : <Share2 size={14} />}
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
          className={`fixed inset-0 z-70 bg-black/60 backdrop-blur-[2px] flex justify-end ${
            mushafDark ? "dark" : ""
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Hukum Bacaan Tajwid"
          onClick={() => setShowTajwidDrawer(false)}
        >
          <div
            className={`w-full max-w-3xl h-full overflow-y-auto p-6 sm:p-8 shadow-2xl border-l ${
              mushafDark
                ? "bg-[#0D0F0E] text-[#F0EBE1] border-[#343C36]"
                : "bg-[#FAF7F0] text-[#1C1917] border-[#DFD5C0]"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between pb-4 mb-6 border-b ${
                mushafDark ? "border-[#2E3630]" : "border-[#E5DEC9]"
              }`}
            >
              <span
                className={`text-xs font-semibold uppercase tracking-[0.18em] ${
                  mushafDark ? "text-[#E6C78B]" : "text-[#8C6A2E]"
                }`}
              >
                Referensi Cepat di Mushaf
              </span>
              <button
                onClick={() => setShowTajwidDrawer(false)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  mushafDark
                    ? "bg-[#1A1F1C] hover:bg-[#242B27] text-[#F0EBE1]"
                    : "bg-[#F3EDE0] hover:bg-[#EAE1CE] text-[#1C1917]"
                }`}
              >
                <X size={15} />
                <span>Tutup</span>
              </button>
            </div>
            <TajwidGuideSection compact highlightedRule={inspectedRule} />
          </div>
        </div>
      )}

      {/* Slide-over Tafsir Kemenag Drawer */}
      <TafsirDrawer
        isOpen={showTafsirDrawer}
        surahNo={surahDetail.nomor}
        surahName={surahDetail.namaLatin}
        targetAyat={tafsirTargetAyat}
        darkMode={mushafDark}
        onSelectAyat={(ayatNo) => scrollToAyat(ayatNo)}
        onClose={() => setShowTafsirDrawer(false)}
      />
    </div>
  );
}
