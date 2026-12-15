"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronRight,
  Loader2,
  RefreshCw,
  Play,
  Pause,
  Volume2,
  Repeat,
  Search,
  X,
  BookOpen,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  Ayat,
  QARI_OPTIONS,
  QariCode,
  QuranLang,
  Surah,
  SurahDetail,
  SurahLink,
} from "@/lib/types";
import {
  DEFAULT_TILAWAH_STATE,
  getLocalDateKey,
  loadTilawahProgress,
  saveTilawahProgress,
  TilawahProgressState,
} from "@/lib/tilawah";
import MushafReader, { MushafViewMode } from "@/components/MushafReader";
import DoaDzikirSection from "@/components/DoaDzikirSection";
import TajwidGuideSection from "@/components/TajwidGuideSection";
import TilawahTracker from "@/components/TilawahTracker";
import SemanticSearchSection from "@/components/SemanticSearchSection";

const API_BASE_ID = "https://equran.id/api/v2";
const API_BASE_EN = "https://equran.id/api/en";
const LANG_STORAGE_KEY = "quran_lang_v1";
const MUSHAF_DARK_KEY = "quran_mushaf_dark_v1";

type ActiveSection = "quran" | "semantic" | "doa" | "tajwid";

type RawEnSurahItem = {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType?: string;
};

type RawEnAyah = {
  numberInSurah: number;
  textArabic: string;
  textLatin?: string;
  textEnglish?: string;
  audio?: Record<string, string>;
};

type RawEnSurahLink = {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
};

type RawEnSurahDetail = RawEnSurahItem & {
  audioFull?: Record<string, string>;
  ayahs: RawEnAyah[];
  nextSurah?: RawEnSurahLink | false;
  previousSurah?: RawEnSurahLink | false;
};

function mapEnLink(link?: RawEnSurahLink | false): SurahLink | false {
  if (!link) return false;
  return {
    nomor: link.number,
    nama: link.name,
    namaLatin: link.englishName,
    jumlahAyat: link.numberOfAyahs,
  };
}

const pageTransitionVariants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>("quran");
  const [quranLang, setQuranLang] = useState<QuranLang>("id");
  const [mushafDark, setMushafDark] = useState<boolean>(false);
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [revelationFilter, setRevelationFilter] = useState<"Semua" | "Mekah" | "Madinah">("Semua");
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<MushafViewMode>("mushaf");
  const [selectedQari, setSelectedQari] = useState<QariCode>("04");
  const [prayerTimes, setPrayerTimes] = useState<Record<string, string> | null>(null);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [locationName, setLocationName] = useState<string>("Jakarta");
  const [searchCity, setSearchCity] = useState<string>("");
  const [playingAudio, setPlayingAudio] = useState<{
    ayat: number;
    url: string;
    surahNo: number;
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isAutoPlay, setIsAutoPlay] = useState<boolean>(true);
  const [dailyInspiration, setDailyInspiration] = useState<{
    text: string;
    arabic?: string;
    source?: string;
  } | null>(null);
  const [lastRead, setLastRead] = useState<{
    nomorSurah: number;
    namaSurah: string;
    nomorAyat: number;
  } | null>(null);
  const [tilawahProgress, setTilawahProgress] = useState<TilawahProgressState>(
    DEFAULT_TILAWAH_STATE
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayatRefs = useRef<Record<number, HTMLElement | null>>({});

  const fetchSurahList = useCallback(async (lang: QuranLang) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const url = lang === "en" ? `${API_BASE_EN}/surah` : `${API_BASE_ID}/surat`;
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data?.data)) {
        if (lang === "en") {
          const mapped: Surah[] = (data.data as RawEnSurahItem[]).map((item) => ({
            nomor: item.number,
            nama: item.name,
            namaLatin: item.englishName,
            arti: item.englishNameTranslation,
            jumlahAyat: item.numberOfAyahs,
            tempatTurun: item.revelationType,
          }));
          setSurahs(mapped);
        } else {
          setSurahs(data.data);
        }
      }
    } catch {
      setErrorMsg("Koneksi gagal. Silakan periksa jaringan internet Anda.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPrayerTimes = useCallback(async (city: string) => {
    try {
      const res = await fetch(
        `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Indonesia&method=11`
      );
      const data = await res.json();
      if (data?.data?.timings) {
        setPrayerTimes(data.data.timings);
        setLocationName(city);
      }
    } catch {
      // Abaikan jika gagal memuat jadwal shalat
    }
  }, []);

  const fetchDailyInspiration = useCallback(async (lang: QuranLang = "id") => {
    const randomSurah = Math.floor(Math.random() * 114) + 1;
    try {
      const url =
        lang === "en"
          ? `${API_BASE_EN}/surah/${randomSurah}`
          : `${API_BASE_ID}/surat/${randomSurah}`;
      const res = await fetch(url);
      const data = await res.json();
      if (lang === "en" && data?.data?.ayahs?.length) {
        const d = data.data as RawEnSurahDetail;
        const idx = Math.floor(Math.random() * d.ayahs.length);
        const a = d.ayahs[idx];
        setDailyInspiration({
          text: a.textEnglish || "",
          arabic: a.textArabic,
          source: `Surah ${d.englishName}: ${a.numberInSurah}`,
        });
      } else if (data?.data?.ayat?.length) {
        const idx = Math.floor(Math.random() * data.data.ayat.length);
        const a = data.data.ayat[idx];
        setDailyInspiration({
          text: a.teksIndonesia,
          arabic: a.teksArab,
          source: `QS. ${data.data.namaLatin}: ${a.nomorAyat}`,
        });
      }
    } catch {
      // Abaikan jika inspirasi harian gagal dimuat
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      audioRef.current = new Audio();
    }
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);

    queueMicrotask(() => {
      setCurrentTime(new Date());
      let initialLang: QuranLang = "id";
      try {
        const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
        if (savedLang === "en" || savedLang === "id") {
          initialLang = savedLang;
          setQuranLang(savedLang);
        }
        const savedDark = localStorage.getItem(MUSHAF_DARK_KEY);
        if (savedDark === "true") setMushafDark(true);
        const savedLastRead = localStorage.getItem("quran_bookmark_v1");
        if (savedLastRead) setLastRead(JSON.parse(savedLastRead));
      } catch {}

      setTilawahProgress(loadTilawahProgress());
      fetchSurahList(initialLang);
      fetchPrayerTimes("Jakarta");
      fetchDailyInspiration(initialLang);
    });

    return () => {
      clearInterval(timer);
      audioRef.current?.pause();
    };
  }, [fetchDailyInspiration, fetchPrayerTimes, fetchSurahList]);

  const loadSurahDetail = async (
    nomor: number,
    targetAyat?: number,
    langOverride?: QuranLang
  ) => {
    setActiveSection("quran");
    setLoading(true);
    setErrorMsg(null);
    const lang = langOverride ?? quranLang;
    try {
      const url =
        lang === "en" ? `${API_BASE_EN}/surah/${nomor}` : `${API_BASE_ID}/surat/${nomor}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data?.data) {
        if (lang === "en") {
          const raw = data.data as RawEnSurahDetail;
          const mapped: SurahDetail = {
            nomor: raw.number,
            nama: raw.name,
            namaLatin: raw.englishName,
            arti: raw.englishNameTranslation,
            jumlahAyat: raw.numberOfAyahs,
            tempatTurun: raw.revelationType,
            audioFull: raw.audioFull,
            ayat: raw.ayahs.map((a) => ({
              nomorAyat: a.numberInSurah,
              teksArab: a.textArabic,
              teksLatin: a.textLatin,
              teksEnglish: a.textEnglish,
              audio: a.audio,
            })),
            suratSelanjutnya: mapEnLink(raw.nextSurah),
            suratSebelumnya: mapEnLink(raw.previousSurah),
            lang: "en",
          };
          setSurahDetail(mapped);
        } else {
          setSurahDetail({ ...data.data, lang: "id" });
        }

        if (targetAyat) {
          setTimeout(() => {
            const el = ayatRefs.current[targetAyat];
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          }, 150);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    } catch {
      setErrorMsg("Gagal memuat isi surat.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangeLang = (newLang: QuranLang) => {
    if (newLang === quranLang) return;
    setQuranLang(newLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, newLang);
    } catch {}
    fetchSurahList(newLang);
    fetchDailyInspiration(newLang);
    if (surahDetail) {
      loadSurahDetail(surahDetail.nomor, undefined, newLang);
    }
  };

  const handleToggleMushafDark = () => {
    setMushafDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MUSHAF_DARK_KEY, String(next));
      } catch {}
      return next;
    });
  };

  // Tilawah & Khatam Progress Handlers
  const updateProgressState = (updater: (prev: TilawahProgressState) => TilawahProgressState) => {
    setTilawahProgress((prev) => {
      const next = updater(prev);
      saveTilawahProgress(next);
      return next;
    });
  };

  const handleUpdateDailyTarget = (newTarget: number) => {
    updateProgressState((prev) => ({
      ...prev,
      dailyTargetAyahs: newTarget,
    }));
  };

  const handleLogManualAyahs = (count: number) => {
    const todayKey = getLocalDateKey();
    updateProgressState((prev) => ({
      ...prev,
      dailyLog: {
        ...prev.dailyLog,
        [todayKey]: (prev.dailyLog[todayKey] ?? 0) + count,
      },
      recentLogs: [
        {
          date: todayKey,
          surahNo: 0,
          surahName: "Catatan Manual",
          ayatCount: count,
          timestamp: Date.now(),
        },
        ...prev.recentLogs,
      ].slice(0, 20),
    }));
  };

  const handleToggleAyatRead = (surahNo: number, surahName: string, ayatNo: number) => {
    const key = `${surahNo}:${ayatNo}`;
    const todayKey = getLocalDateKey();
    updateProgressState((prev) => {
      const exists = prev.readAyatKeys.includes(key);
      const nextKeys = exists
        ? prev.readAyatKeys.filter((k) => k !== key)
        : [...prev.readAyatKeys, key];
      const delta = exists ? -1 : 1;
      const nextDaily = Math.max(0, (prev.dailyLog[todayKey] ?? 0) + delta);
      return {
        ...prev,
        readAyatKeys: nextKeys,
        dailyLog: { ...prev.dailyLog, [todayKey]: nextDaily },
        recentLogs: exists
          ? prev.recentLogs
          : [
              {
                date: todayKey,
                surahNo,
                surahName: `${surahName}:${ayatNo}`,
                ayatCount: 1,
                timestamp: Date.now(),
              },
              ...prev.recentLogs,
            ].slice(0, 20),
      };
    });
  };

  const handleMarkSurahRead = (surahNo: number, surahName: string, totalAyat: number) => {
    const todayKey = getLocalDateKey();
    updateProgressState((prev) => {
      const existing = new Set(prev.readAyatKeys);
      let newlyAdded = 0;
      for (let i = 1; i <= totalAyat; i++) {
        const k = `${surahNo}:${i}`;
        if (!existing.has(k)) {
          existing.add(k);
          newlyAdded++;
        }
      }
      if (newlyAdded === 0) return prev;
      return {
        ...prev,
        readAyatKeys: Array.from(existing),
        dailyLog: {
          ...prev.dailyLog,
          [todayKey]: (prev.dailyLog[todayKey] ?? 0) + newlyAdded,
        },
        recentLogs: [
          {
            date: todayKey,
            surahNo,
            surahName: `Surat ${surahName}`,
            ayatCount: newlyAdded,
            timestamp: Date.now(),
          },
          ...prev.recentLogs,
        ].slice(0, 20),
      };
    });
  };

  const handleResetTilawah = () => {
    saveTilawahProgress(DEFAULT_TILAWAH_STATE);
    setTilawahProgress(DEFAULT_TILAWAH_STATE);
  };

  const toggleAudio = useCallback(
    async (ayat: Ayat) => {
      if (!audioRef.current || !surahDetail) return;
      const url = ayat.audio?.[selectedQari] || ayat.audio?.["04"] || ayat.audio?.["03"] || "";
      if (!url) return;

      if (playingAudio?.url === url) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          audioRef.current.play().catch(() => {});
          setIsPlaying(true);
        }
      } else {
        audioRef.current.pause();
        audioRef.current.src = url;
        setPlayingAudio({ ayat: ayat.nomorAyat, url, surahNo: surahDetail.nomor });
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
        const target = ayatRefs.current[ayat.nomorAyat];
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        }
      }
    },
    [isPlaying, playingAudio, selectedQari, surahDetail]
  );

  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    const handleEnded = () => {
      setIsPlaying(false);
      if (isAutoPlay && surahDetail && playingAudio) {
        const nextAyat = surahDetail.ayat.find(
          (a) => a.nomorAyat === playingAudio.ayat + 1
        );
        if (nextAyat) {
          setTimeout(() => toggleAudio(nextAyat), 500);
        }
      }
    };

    audioEl.addEventListener("ended", handleEnded);
    return () => audioEl.removeEventListener("ended", handleEnded);
  }, [playingAudio, isAutoPlay, surahDetail, toggleAudio]);

  const handleBookmarkAyat = (nomorAyat: number) => {
    if (!surahDetail) return;
    const bm = {
      nomorSurah: surahDetail.nomor,
      namaSurah: surahDetail.namaLatin,
      nomorAyat,
    };
    setLastRead(bm);
    try {
      localStorage.setItem("quran_bookmark_v1", JSON.stringify(bm));
    } catch {}
  };

  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCity.trim()) {
      fetchPrayerTimes(searchCity.trim());
      setSearchCity("");
    }
  };

  const closeAudioPlayer = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
    setPlayingAudio(null);
  };

  const filteredSurahs = surahs.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.namaLatin.toLowerCase().includes(q) ||
      s.arti.toLowerCase().includes(q) ||
      s.nomor.toString().includes(q);
    const rev = (s.tempatTurun || "").toLowerCase();
    const matchesRev =
      revelationFilter === "Semua" ||
      (revelationFilter === "Mekah" && (rev === "mekah" || rev === "meccan")) ||
      (revelationFilter === "Madinah" && (rev === "madinah" || rev === "medinan"));
    return matchesSearch && matchesRev;
  });

  const activeQariName =
    QARI_OPTIONS.find((q) => q.code === selectedQari)?.name ?? "Ibrahim Al-Dossari";

  const scrollToSectionId = (id: string) => {
    setActiveSection("quran");
    setSurahDetail(null);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1C1917] selection:bg-[#EAE1CE]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 inset-x-0 z-50 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#E5DEC9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            onClick={() => {
              setActiveSection("quran");
              setSurahDetail(null);
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nurul Qur&apos;an
          </button>

          {/* Zone 2: Concise Navigation Links (4-5 single-line clean text links) */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          >
            <button
              onClick={() => {
                setActiveSection("quran");
                setSurahDetail(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                activeSection === "quran"
                  ? "text-[#14532D] border-b-2 border-[#14532D] font-semibold"
                  : "hover:text-[#1C1917]"
              }`}
            >
              Al-Qur&apos;an
            </button>
            <button
              onClick={() => {
                setActiveSection("semantic");
                setSurahDetail(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                activeSection === "semantic"
                  ? "text-[#14532D] border-b-2 border-[#14532D] font-semibold"
                  : "hover:text-[#1C1917]"
              }`}
            >
              Pencarian Semantik
            </button>
            <button
              onClick={() => {
                setActiveSection("doa");
                setSurahDetail(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                activeSection === "doa"
                  ? "text-[#14532D] border-b-2 border-[#14532D] font-semibold"
                  : "hover:text-[#1C1917]"
              }`}
            >
              Doa &amp; Dzikir
            </button>
            <button
              onClick={() => {
                setActiveSection("tajwid");
                setSurahDetail(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                activeSection === "tajwid"
                  ? "text-[#14532D] border-b-2 border-[#14532D] font-semibold"
                  : "hover:text-[#1C1917]"
              }`}
            >
              Panduan Tajwid
            </button>
            <button
              onClick={() => scrollToSectionId("progres-tilawah")}
              className="whitespace-nowrap shrink-0 hover:text-[#1C1917] transition-colors cursor-pointer pb-0.5"
            >
              Target Khatam
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0 flex items-center gap-2">
            <button
              onClick={() => {
                setActiveSection("semantic");
                setSurahDetail(null);
              }}
              className="p-2 rounded-lg bg-[#F3EDE0] text-[#57534E] hover:text-[#1C1917] hover:bg-[#EAE1CE] transition-colors cursor-pointer lg:hidden"
              title="Pencarian Semantik AI"
              aria-label="Buka Pencarian Semantik"
            >
              <Sparkles size={16} className="text-[#14532D]" />
            </button>
            <button
              onClick={() => {
                if (lastRead) {
                  loadSurahDetail(lastRead.nomorSurah, lastRead.nomorAyat);
                } else {
                  loadSurahDetail(1);
                }
              }}
              className="px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              {lastRead ? `Lanjut ${lastRead.namaSurah}` : "Buka Al-Fatihah"}
            </button>
          </div>
        </div>

        {/* Mobile Compact Nav Row */}
        <div className="lg:hidden border-t border-[#ECE5D5] px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-semibold text-[#57534E]">
          <button
            onClick={() => {
              setActiveSection("quran");
              setSurahDetail(null);
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === "quran" ? "text-[#14532D]" : ""
            }`}
          >
            Al-Qur&apos;an
          </button>
          <button
            onClick={() => {
              setActiveSection("semantic");
              setSurahDetail(null);
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
              activeSection === "semantic" ? "text-[#14532D]" : ""
            }`}
          >
            <Sparkles size={12} />
            <span>Semantik</span>
          </button>
          <button
            onClick={() => {
              setActiveSection("doa");
              setSurahDetail(null);
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === "doa" ? "text-[#14532D]" : ""
            }`}
          >
            Doa &amp; Dzikir
          </button>
          <button
            onClick={() => {
              setActiveSection("tajwid");
              setSurahDetail(null);
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === "tajwid" ? "text-[#14532D]" : ""
            }`}
          >
            Panduan Tajwid
          </button>
          <button
            onClick={() => scrollToSectionId("progres-tilawah")}
            className="whitespace-nowrap shrink-0 cursor-pointer"
          >
            Target Khatam
          </button>
          <button
            onClick={() => scrollToSectionId("jadwal-shalat")}
            className="whitespace-nowrap shrink-0 cursor-pointer"
          >
            Jadwal Shalat
          </button>
        </div>
      </header>

      {/* Main Content with Smooth Framer Motion Cross-Section Transitions */}
      <main>
        <AnimatePresence mode="wait">
          {activeSection === "semantic" ? (
            <motion.div
              key="semantic-section"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <SemanticSearchSection
                onOpenSurahAndAyat={(surahNo, ayatNo) => {
                  loadSurahDetail(surahNo, ayatNo);
                }}
                onNavigateToDoa={() => {
                  setActiveSection("doa");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </motion.div>
          ) : activeSection === "doa" ? (
            <motion.div
              key="doa-section"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <DoaDzikirSection />
            </motion.div>
          ) : activeSection === "tajwid" ? (
            <motion.div
              key="tajwid-section"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <TajwidGuideSection />
            </motion.div>
          ) : loading ? (
            <motion.div
              key="loading-spinner"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center justify-center min-h-[70vh] gap-3 text-[#78716C]"
            >
              <Loader2 className="animate-spin text-[#14532D]" size={36} />
              <p className="text-xs font-semibold uppercase tracking-[0.2em]">
                Memuat Mushaf...
              </p>
            </motion.div>
          ) : errorMsg ? (
            <motion.div
              key="error-box"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="max-w-xl mx-auto px-6 py-20 text-center space-y-4"
            >
              <p className="text-sm font-medium text-[#7F1D1D]">{errorMsg}</p>
              <button
                onClick={() => fetchSurahList(quranLang)}
                className="px-5 py-2.5 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] cursor-pointer"
              >
                Muat Ulang
              </button>
            </motion.div>
          ) : surahDetail ? (
            <motion.div
              key={`surah-${surahDetail.nomor}-${surahDetail.lang}`}
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <MushafReader
                surahDetail={surahDetail}
                viewMode={viewMode}
                setViewMode={setViewMode}
                quranLang={quranLang}
                onChangeLang={handleChangeLang}
                mushafDark={mushafDark}
                onToggleMushafDark={handleToggleMushafDark}
                selectedQari={selectedQari}
                setSelectedQari={setSelectedQari}
                playingAudio={playingAudio}
                isPlaying={isPlaying}
                onToggleAudio={toggleAudio}
                onBookmarkAyat={handleBookmarkAyat}
                lastRead={lastRead}
                tilawahProgress={tilawahProgress}
                onToggleAyatRead={handleToggleAyatRead}
                onMarkSurahRead={handleMarkSurahRead}
                onBack={() => setSurahDetail(null)}
                onNavigateSurah={(nomor) => loadSurahDetail(nomor)}
                ayatRefs={ayatRefs}
              />
            </motion.div>
          ) : (
            <motion.div
              key="quran-index"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-10"
            >
              {/* Hero & Prayer Times Asymmetric Split */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                <section className="lg:col-span-2 bg-[#143D2B] text-[#FAF7F0] rounded-2xl p-7 md:p-10 flex flex-col justify-between gap-8 border border-[#1E523B]">
                  <div className="space-y-6">
                    <div className="text-xs font-medium tracking-wide text-[#D6CEBE]">
                      <span>{locationName}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {currentTime
                          ? currentTime.toLocaleDateString("id-ID", {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                          : "---"}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">
                        {currentTime
                          ? currentTime.toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })
                          : "--:--"}
                      </span>
                    </div>

                    {lastRead ? (
                      <div className="space-y-3">
                        <p className="text-xs uppercase tracking-[0.18em] text-[#E6C78B] font-semibold">
                          Terakhir Dibaca
                        </p>
                        <h1 className="font-display text-4xl md:text-5xl font-semibold leading-tight text-balance">
                          QS. {lastRead.namaSurah}, Ayat {lastRead.nomorAyat}
                        </h1>
                        <p className="text-sm text-[#DCE7DF] max-w-xl leading-relaxed">
                          Mushaf standar LPMQ Isep Misbah dengan pewarnaan tajwid interaktif, pencarian semantik AI, mode malam, terjemahan Indonesia &amp; Inggris, serta target khatam.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <p className="mushaf-font text-4xl md:text-5xl text-[#F5E6C4] leading-normal">
                          بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
                        </p>
                        <h1 className="font-display text-3xl md:text-4xl font-semibold leading-tight text-balance">
                          Mushaf Al-Qur&apos;an, Tajwid &amp; Doa Harian
                        </h1>
                        <p className="text-sm text-[#DCE7DF] max-w-xl leading-relaxed">
                          &ldquo;Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang.&rdquo;
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() =>
                        lastRead
                          ? loadSurahDetail(lastRead.nomorSurah, lastRead.nomorAyat)
                          : loadSurahDetail(1)
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E6C78B] text-[#1C1917] text-xs font-bold hover:bg-[#DFBA72] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen size={15} />
                      <span>{lastRead ? "Lanjutkan Membaca" : "Buka Mushaf Al-Fatihah"}</span>
                      <ChevronRight size={15} />
                    </button>
                    <button
                      onClick={() => {
                        setActiveSection("semantic");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/10 text-xs font-semibold text-[#FAF7F0] hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles size={14} className="text-[#E6C78B]" />
                      <span>Pencarian Semantik</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveSection("doa");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="text-xs font-semibold text-[#DCE7DF] underline underline-offset-4 hover:text-[#FAF7F0] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Doa &amp; Dzikir
                    </button>
                  </div>
                </section>

                {/* Prayer Times Archival Card */}
                <aside
                  id="jadwal-shalat"
                  className="bg-[#FCF9F2] border border-[#E5DEC9] rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#EFE9D8] pb-3.5">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                        Jadwal Shalat
                      </h2>
                      <p className="text-xs text-[#78716C]">{locationName}</p>
                    </div>
                    <form onSubmit={handleCitySearch} className="relative">
                      <input
                        type="text"
                        placeholder="Cari kota..."
                        value={searchCity}
                        onChange={(e) => setSearchCity(e.target.value)}
                        className="bg-[#F3EDE0] border border-[#DFD5C0] text-xs py-1.5 pl-3 pr-8 rounded-lg w-28 focus:w-36 transition-all outline-none focus:border-[#14532D] text-[#1C1917]"
                      />
                      <button
                        type="submit"
                        aria-label="Cari kota jadwal shalat"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                      >
                        <Search size={13} />
                      </button>
                    </form>
                  </div>

                  {prayerTimes ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { label: "Imsak", time: prayerTimes.Imsak },
                        { label: "Subuh", time: prayerTimes.Fajr },
                        { label: "Dzuhur", time: prayerTimes.Dhuhr },
                        { label: "Ashar", time: prayerTimes.Asr },
                        { label: "Maghrib", time: prayerTimes.Maghrib },
                        { label: "Isya", time: prayerTimes.Isha },
                      ].map((p) => (
                        <div
                          key={p.label}
                          className="bg-[#F5EFE2] border border-[#E7DEC8] px-3 py-2.5 rounded-xl flex items-center justify-between gap-2"
                        >
                          <span className="text-xs font-medium text-[#57534E]">{p.label}</span>
                          <span className="text-sm font-bold text-[#1C1917] tabular-nums">
                            {p.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-xs text-[#78716C] py-8">
                      Memuat jadwal shalat...
                    </div>
                  )}
                </aside>
              </div>

              {/* Semantic Search Quick Banner */}
              <section className="bg-linear-to-r from-[#FCF9F2] to-[#F5EFE2] border border-[#E5DEC9] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C6A2E]">
                    <Sparkles size={14} className="text-[#14532D]" />
                    <span>Pencarian Semantik Natural Al-Qur&apos;an &amp; Doa</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                    Tanyakan Topik Apa Saja Menggunakan Bahasa Sehari-hari
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setActiveSection("semantic");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer shrink-0 shadow-xs"
                >
                  <Sparkles size={15} />
                  <span>Buka Pencarian Semantik</span>
                  <ArrowRight size={14} />
                </button>
              </section>

              {/* Daily Tilawah & Khatam Tracker */}
              <TilawahTracker
                progress={tilawahProgress}
                onUpdateTarget={handleUpdateDailyTarget}
                onLogManualAyahs={handleLogManualAyahs}
                onResetProgress={handleResetTilawah}
              />

              {/* Daily Verse Inspiration */}
              {dailyInspiration && (
                <section className="bg-[#FCF9F2] border border-[#E5DEC9] rounded-2xl px-6 py-6 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2.5 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E]">
                      Renungan Ayat Hari Ini · {dailyInspiration.source}
                    </p>
                    {dailyInspiration.arabic && (
                      <p className="mushaf-font text-2xl md:text-[28px] text-[#1C1917] leading-loose text-right">
                        {dailyInspiration.arabic}
                      </p>
                    )}
                    <p className="text-sm md:text-[15px] text-[#44403C] leading-relaxed">
                      &ldquo;{dailyInspiration.text}&rdquo;
                    </p>
                  </div>
                  <button
                    onClick={() => fetchDailyInspiration(quranLang)}
                    className="self-start md:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F3EDE0] text-xs font-semibold text-[#1C1917] hover:bg-[#EAE1CE] transition-colors cursor-pointer shrink-0"
                    title="Ganti ayat inspirasi"
                  >
                    <RefreshCw size={14} />
                    <span>Ayat Lain</span>
                  </button>
                </section>
              )}

              {/* Surah Directory */}
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DEC9] pb-4">
                  <div>
                    <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
                      {quranLang === "en" ? "Surah Index" : "Daftar Surat Al-Qur'an"}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {/* Language Segmented Control (Indonesia / English) */}
                    <div className="flex bg-[#EFE8D6] p-1 rounded-lg" role="group" aria-label="Pilih bahasa Al-Qur'an">
                      <button
                        onClick={() => handleChangeLang("id")}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          quranLang === "id"
                            ? "bg-[#FCF9F2] text-[#14532D]"
                            : "text-[#57534E] hover:text-[#1C1917]"
                        }`}
                      >
                        Indonesia
                      </button>
                      <button
                        onClick={() => handleChangeLang("en")}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          quranLang === "en"
                            ? "bg-[#FCF9F2] text-[#14532D]"
                            : "text-[#57534E] hover:text-[#1C1917]"
                        }`}
                      >
                        English
                      </button>
                    </div>

                    <div className="flex bg-[#EFE8D6] p-1 rounded-lg">
                      {(["Semua", "Mekah", "Madinah"] as const).map((rev) => (
                        <button
                          key={rev}
                          onClick={() => setRevelationFilter(rev)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            revelationFilter === rev
                              ? "bg-[#FCF9F2] text-[#14532D]"
                              : "text-[#57534E] hover:text-[#1C1917]"
                          }`}
                        >
                          {rev === "Mekah"
                            ? quranLang === "en"
                              ? "Meccan"
                              : "Makkiyah"
                            : rev === "Madinah"
                            ? quranLang === "en"
                              ? "Medinan"
                              : "Madaniyah"
                            : quranLang === "en"
                            ? "All"
                            : "Semua"}
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <Search
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C]"
                      />
                      <input
                        type="text"
                        placeholder={quranLang === "en" ? "Search surah or number..." : "Cari surat atau nomor..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-[#FCF9F2] border border-[#DFD5C0] py-2 pl-10 pr-4 rounded-xl w-full sm:w-64 text-sm outline-none focus:border-[#14532D] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSurahs.map((s) => (
                    <button
                      key={s.nomor}
                      onClick={() => loadSurahDetail(s.nomor)}
                      className="bg-[#FCF9F2] border border-[#E5DEC9] p-5 rounded-2xl text-left hover:border-[#C9A96E] hover:bg-[#FAF4E8] transition-colors group flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="flex items-center gap-4 min-w-0">
                        <span className="w-10 h-10 bg-[#F3EDE0] text-[#57534E] rounded-xl flex items-center justify-center font-bold text-xs tabular-nums group-hover:bg-[#14532D] group-hover:text-[#FAF7F0] transition-colors shrink-0">
                          {s.nomor}
                        </span>
                        <span className="block min-w-0">
                          <span className="block font-semibold text-base text-[#1C1917] truncate">
                            {s.namaLatin}
                          </span>
                          <span className="block text-xs text-[#78716C] truncate">
                            {s.arti} ·{" "}
                            <span className="tabular-nums">
                              {s.jumlahAyat} {quranLang === "en" ? "Ayahs" : "Ayat"}
                            </span>
                          </span>
                        </span>
                      </span>
                      <span className="mushaf-font text-2xl text-[#57534E] group-hover:text-[#14532D] transition-colors shrink-0">
                        {s.nama}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-24 mb-24 px-6">
        <div className="max-w-2xl mx-auto text-center pt-10 border-t border-[#E5DEC9] space-y-4">
          <p className="font-display text-xl md:text-2xl italic text-[#44403C] leading-relaxed">
            &ldquo;Cahaya Al-Qur&apos;an ini didedikasikan dengan sepenuh cinta untuk keteduhan hatiku,{" "}
            <span className="font-semibold not-italic text-[#14532D]">Nikmatus Sholikah</span>, serta pelita masa depanku,{" "}
            <span className="font-semibold not-italic text-[#14532D]">Altaïr Ibnu Sina</span>.&rdquo;
          </p>
          <p className="text-xs text-[#78716C]">
            © 2026 Nurul Qur&apos;an Digital · Dari hati seorang ayah untuk keluarga kecilnya
          </p>
        </div>
      </footer>

      {/* Floating Audio Player Bar */}
      {playingAudio && (
        <div className="fixed bottom-5 inset-x-0 flex justify-center z-60 px-4">
          <div className="bg-[#1C1917] text-[#FAF7F0] border border-[#3E3935] shadow-2xl rounded-2xl px-5 py-3 flex items-center gap-5 max-w-lg w-full justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 bg-[#14532D] rounded-lg flex items-center justify-center text-[#E6C78B] shrink-0">
                <Volume2 size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#E6C78B] truncate">
                  {surahDetail?.namaLatin || `Surat ${playingAudio.surahNo}`} · Ayat{" "}
                  <span className="tabular-nums">{playingAudio.ayat}</span>
                </p>
                <p className="text-[11px] text-[#D6D3D1] truncate">{activeQariName}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsAutoPlay((v) => !v)}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  isAutoPlay ? "text-[#E6C78B] bg-white/10" : "text-[#A8A29E] hover:text-white"
                }`}
                title="Putar otomatis ayat berikutnya"
                aria-label="Toggle putar otomatis"
              >
                <Repeat size={16} />
              </button>
              <button
                onClick={() => {
                  if (!audioRef.current) return;
                  if (isPlaying) {
                    audioRef.current.pause();
                    setIsPlaying(false);
                  } else {
                    audioRef.current.play().catch(() => {});
                    setIsPlaying(true);
                  }
                }}
                className="w-10 h-10 bg-[#14532D] hover:bg-[#166534] text-[#FAF7F0] rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                aria-label={isPlaying ? "Jeda audio" : "Putar audio"}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
              </button>
              <button
                onClick={closeAudioPlayer}
                className="p-2 text-[#A8A29E] hover:text-white transition-colors cursor-pointer"
                aria-label="Tutup pemutar audio"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}