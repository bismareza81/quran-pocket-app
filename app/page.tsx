"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Bookmark,
  ChevronRight,
  Compass,
  HardDriveDownload,
  Loader2,
  LocateFixed,
  Moon,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  BookOpen,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  AudioRepeatMode,
  AudioTimestampBookmark,
  Ayat,
  AyatBookmark,
  getMuhammadTahaFullSurahUrl,
  HijriDateInfo,
  QARI_OPTIONS,
  QariCode,
  QuranLang,
  SavedLocation,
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
import { loadBookmarks, saveBookmarks, toggleBookmarkEntry } from "@/lib/bookmarks";
import { loadAudioBookmarks, saveAudioBookmarks } from "@/lib/audioBookmarks";
import {
  formatHijriDate,
  getNextPrayer,
  loadSavedLocation,
  persistLocation,
} from "@/lib/prayer";
import {
  DEFAULT_READER_SETTINGS,
  loadReaderSettings,
  ReaderSettings,
  saveReaderSettings,
} from "@/lib/readerSettings";
import { JUZ_LIST } from "@/lib/juz";
import MushafReader, { MushafViewMode } from "@/components/MushafReader";
import DoaDzikirSection from "@/components/DoaDzikirSection";
import TajwidGuideSection from "@/components/TajwidGuideSection";
import TilawahTracker from "@/components/TilawahTracker";
import SemanticSearchSection from "@/components/SemanticSearchSection";
import IbadahHubSection from "@/components/IbadahHubSection";
import AudioPlayerBar, { ActiveAudioState } from "@/components/AudioPlayerBar";
import BookmarksDrawer from "@/components/BookmarksDrawer";
import BackupModal from "@/components/BackupModal";
import { PWAInstallButton } from "@/components/PWAInstallControls";

const API_BASE_ID = "https://equran.id/api/v2";
const API_BASE_EN = "https://equran.id/api/en";
const LANG_STORAGE_KEY = "quran_lang_v1";
const MUSHAF_DARK_KEY = "quran_mushaf_dark_v1";
const APP_DARK_KEY = "quran_app_dark_v1";

type ActiveSection = "quran" | "semantic" | "doa" | "ibadah" | "tajwid";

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
  const [quranBrowseMode, setQuranBrowseMode] = useState<"surah" | "juz">("surah");
  const [quranLang, setQuranLang] = useState<QuranLang>("id");
  const [appDark, setAppDark] = useState<boolean>(false);
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(DEFAULT_READER_SETTINGS);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [rangeLoop, setRangeLoop] = useState<{
    surahNo: number;
    startAyat: number;
    endAyat: number;
    active: boolean;
  } | null>(null);
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [revelationFilter, setRevelationFilter] = useState<"Semua" | "Mekah" | "Madinah">("Semua");
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<MushafViewMode>("mushaf");
  const [selectedQari, setSelectedQari] = useState<QariCode>("04");
  const [prayerTimes, setPrayerTimes] = useState<Record<string, string> | null>(null);
  const [hijriDate, setHijriDate] = useState<HijriDateInfo | null>(null);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [savedLocation, setSavedLocation] = useState<SavedLocation>({
    mode: "city",
    name: "Jakarta",
  });
  const [locationName, setLocationName] = useState<string>("Jakarta");
  const [searchCity, setSearchCity] = useState<string>("");
  const [locatingGps, setLocatingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [playingAudio, setPlayingAudio] = useState<ActiveAudioState | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<AudioRepeatMode>("auto");
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [audioCurrentTime, setAudioCurrentTime] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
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
  const [savedBookmarks, setSavedBookmarks] = useState<AyatBookmark[]>([]);
  const [audioBookmarks, setAudioBookmarks] = useState<AudioTimestampBookmark[]>([]);
  const [showBookmarksDrawer, setShowBookmarksDrawer] = useState<boolean>(false);
  const [showBackupModal, setShowBackupModal] = useState<boolean>(false);
  const [tilawahProgress, setTilawahProgress] = useState<TilawahProgressState>(
    DEFAULT_TILAWAH_STATE
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const ayatRefs = useRef<Record<number, HTMLElement | null>>({});
  const urlInitializedRef = useRef<boolean>(false);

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

  const fetchPrayerTimesByCity = useCallback(async (city: string, save = true) => {
    setGpsError(null);
    try {
      const res = await fetch(
        `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Indonesia&method=11`
      );
      const data = await res.json();
      if (data?.data?.timings) {
        setPrayerTimes(data.data.timings);
        setHijriDate(formatHijriDate(data.data.date?.hijri));
        setLocationName(city);
        const loc: SavedLocation = { mode: "city", name: city };
        setSavedLocation(loc);
        if (save) persistLocation(loc);
      }
    } catch {
      setGpsError("Gagal memuat jadwal shalat kota tersebut.");
    }
  }, []);

  const fetchPrayerTimesByCoords = useCallback(
    async (latitude: number, longitude: number, label = "Lokasi GPS", save = true) => {
      setGpsError(null);
      try {
        const ts = Math.floor(Date.now() / 1000);
        const res = await fetch(
          `https://api.aladhan.com/v1/timings/${ts}?latitude=${latitude}&longitude=${longitude}&method=11`
        );
        const data = await res.json();
        if (data?.data?.timings) {
          setPrayerTimes(data.data.timings);
          setHijriDate(formatHijriDate(data.data.date?.hijri));
          setLocationName(label);
          const loc: SavedLocation = { mode: "coords", name: label, latitude, longitude };
          setSavedLocation(loc);
          if (save) {
            persistLocation(loc);
          }
        }
      } catch {
        setGpsError("Gagal memuat jadwal shalat untuk koordinat GPS.");
      }
    },
    []
  );

  const handleUseGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsError("Perangkat tidak mendukung GPS.");
      return;
    }
    setLocatingGps(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const label = `GPS (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;
        await fetchPrayerTimesByCoords(latitude, longitude, label, true);
        setLocatingGps(false);
      },
      () => {
        setGpsError("Izin lokasi ditolak. Silakan cari kota manual.");
        setLocatingGps(false);
      },
      { timeout: 10000 }
    );
  };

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

  const loadSurahDetail = useCallback(
    async (nomor: number, targetAyat?: number, langOverride?: QuranLang) => {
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
            }, 180);
          } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }
      } catch {
        setErrorMsg("Gagal memuat isi surat.");
      } finally {
        setLoading(false);
      }
    },
    [quranLang]
  );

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
        const savedAppDark = localStorage.getItem(APP_DARK_KEY) === "true";
        setAppDark(savedAppDark);
        document.documentElement.classList.toggle("dark", savedAppDark);

        const savedMushafDark = localStorage.getItem(MUSHAF_DARK_KEY);
        const loadedReader = loadReaderSettings();
        if (loadedReader.theme === "light" && savedMushafDark === "true") {
          setReaderSettings({ ...loadedReader, theme: "dark" });
        } else {
          setReaderSettings(loadedReader);
        }

        const savedLastRead = localStorage.getItem("quran_bookmark_v1");
        if (savedLastRead) setLastRead(JSON.parse(savedLastRead));
      } catch {}

      setSavedBookmarks(loadBookmarks());
      setAudioBookmarks(loadAudioBookmarks());
      setTilawahProgress(loadTilawahProgress());
      fetchSurahList(initialLang);
      fetchDailyInspiration(initialLang);

      const loc = loadSavedLocation();
      setSavedLocation(loc);
      if (loc.mode === "coords") {
        fetchPrayerTimesByCoords(loc.latitude, loc.longitude, loc.name, false);
      } else {
        fetchPrayerTimesByCity(loc.name, false);
      }

      // Restore URL deep-link state (?section=... or ?surah=...&ayat=...)
      const params = new URLSearchParams(window.location.search);
      const urlSection = params.get("section");
      const urlSurah = parseInt(params.get("surah") || "", 10);
      const urlAyat = parseInt(params.get("ayat") || "", 10);
      if (Number.isFinite(urlSurah) && urlSurah >= 1 && urlSurah <= 114) {
        loadSurahDetail(
          urlSurah,
          Number.isFinite(urlAyat) && urlAyat >= 1 ? urlAyat : undefined,
          initialLang
        );
      } else if (
        urlSection === "semantic" ||
        urlSection === "doa" ||
        urlSection === "ibadah" ||
        urlSection === "tajwid"
      ) {
        setActiveSection(urlSection);
      }
      urlInitializedRef.current = true;
    });

    return () => {
      clearInterval(timer);
      audioRef.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync URL query params for shareable deep-links & refresh persistence
  useEffect(() => {
    if (!urlInitializedRef.current || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (surahDetail && activeSection === "quran") {
      params.set("surah", String(surahDetail.nomor));
      if (lastRead && lastRead.nomorSurah === surahDetail.nomor) {
        params.set("ayat", String(lastRead.nomorAyat));
      }
    } else if (activeSection !== "quran") {
      params.set("section", activeSection);
    }
    const nextSearch = params.toString();
    const nextUrl = nextSearch ? `${window.location.pathname}?${nextSearch}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [activeSection, surahDetail, lastRead]);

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

  const handleUpdateReaderSettings = (next: ReaderSettings) => {
    setReaderSettings(next);
    saveReaderSettings(next);
    const isDark = next.theme === "dark" || next.theme === "oled";
    try {
      localStorage.setItem(MUSHAF_DARK_KEY, String(isDark));
    } catch {}
  };

  const handleToggleAppDark = () => {
    setAppDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      const nextTheme = next ? "dark" : "light";
      const updatedSettings: ReaderSettings = { ...readerSettings, theme: nextTheme };
      setReaderSettings(updatedSettings);
      saveReaderSettings(updatedSettings);
      try {
        localStorage.setItem(APP_DARK_KEY, String(next));
        localStorage.setItem(MUSHAF_DARK_KEY, String(next));
      } catch {}
      return next;
    });
  };

  const handleRestoredBackup = () => {
    try {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "en" || savedLang === "id") setQuranLang(savedLang);
      const savedAppDark = localStorage.getItem(APP_DARK_KEY) === "true";
      setAppDark(savedAppDark);
      document.documentElement.classList.toggle("dark", savedAppDark);
      const savedLastRead = localStorage.getItem("quran_bookmark_v1");
      if (savedLastRead) setLastRead(JSON.parse(savedLastRead));
    } catch {}
    setReaderSettings(loadReaderSettings());
    setSavedBookmarks(loadBookmarks());
    setAudioBookmarks(loadAudioBookmarks());
    setTilawahProgress(loadTilawahProgress());
    const loc = loadSavedLocation();
    setSavedLocation(loc);
    if (loc.mode === "coords") {
      fetchPrayerTimesByCoords(loc.latitude, loc.longitude, loc.name, false);
    } else {
      fetchPrayerTimesByCity(loc.name, false);
    }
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
      // Muhammad Taha Al-Junaid tersedia sebagai rekaman per-surat penuh (65 surat)
      if (selectedQari === "07") {
        const tahaFullUrl = getMuhammadTahaFullSurahUrl(surahDetail.nomor);
        if (tahaFullUrl) {
          if (playingAudio?.url === tahaFullUrl && playingAudio.isFullSurah) {
            if (isPlaying) {
              audioRef.current.pause();
              setIsPlaying(false);
            } else {
              audioRef.current.playbackRate = playbackSpeed;
              audioRef.current.play().catch(() => {});
              setIsPlaying(true);
            }
            return;
          }
          audioRef.current.pause();
          pendingSeekRef.current = null;
          audioRef.current.src = tahaFullUrl;
          audioRef.current.playbackRate = playbackSpeed;
          setAudioCurrentTime(0);
          setAudioDuration(0);
          setPlayingAudio({
            ayat: 0,
            url: tahaFullUrl,
            surahNo: surahDetail.nomor,
            surahName: surahDetail.namaLatin,
            isFullSurah: true,
          });
          audioRef.current.play().catch(() => {});
          setIsPlaying(true);
          return;
        }
      }
      const url =
        selectedQari === "07"
          ? ayat.audio?.["05"] || ayat.audio?.["04"] || ""
          : ayat.audio?.[selectedQari] || ayat.audio?.["04"] || ayat.audio?.["03"] || "";
      if (!url) return;

      if (playingAudio?.url === url && !playingAudio.isFullSurah) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          audioRef.current.playbackRate = playbackSpeed;
          audioRef.current.play().catch(() => {});
          setIsPlaying(true);
        }
      } else {
        audioRef.current.pause();
        pendingSeekRef.current = null;
        audioRef.current.src = url;
        audioRef.current.playbackRate = playbackSpeed;
        setAudioCurrentTime(0);
        setAudioDuration(0);
        setPlayingAudio({
          ayat: ayat.nomorAyat,
          url,
          surahNo: surahDetail.nomor,
          surahName: surahDetail.namaLatin,
          isFullSurah: false,
        });
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
        const target = ayatRefs.current[ayat.nomorAyat];
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        }
      }
    },
    [isPlaying, playbackSpeed, playingAudio, selectedQari, surahDetail]
  );

  const playFullSurah = useCallback(() => {
    if (!audioRef.current || !surahDetail) return;
    const tahaUrl =
      selectedQari === "07" ? getMuhammadTahaFullSurahUrl(surahDetail.nomor) : null;
    const url =
      selectedQari === "07"
        ? tahaUrl || surahDetail.audioFull?.["05"] || surahDetail.audioFull?.["04"] || ""
        : surahDetail.audioFull?.[selectedQari] ||
          surahDetail.audioFull?.["04"] ||
          surahDetail.audioFull?.["03"] ||
          "";
    if (!url) {
      if (surahDetail.ayat[0]) toggleAudio(surahDetail.ayat[0]);
      return;
    }
    if (playingAudio?.url === url && playingAudio.isFullSurah) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.playbackRate = playbackSpeed;
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }
    audioRef.current.pause();
    pendingSeekRef.current = null;
    audioRef.current.src = url;
    audioRef.current.playbackRate = playbackSpeed;
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setPlayingAudio({
      ayat: 0,
      url,
      surahNo: surahDetail.nomor,
      surahName: surahDetail.namaLatin,
      isFullSurah: true,
    });
    audioRef.current.play().catch(() => {});
    setIsPlaying(true);
  }, [isPlaying, playbackSpeed, playingAudio, selectedQari, surahDetail, toggleAudio]);

  const handleSaveAudioTimestamp = (label?: string) => {
    if (!playingAudio || !audioRef.current) return;
    const timeSeconds = Number((audioRef.current.currentTime || 0).toFixed(1));
    const entry: AudioTimestampBookmark = {
      id: `${playingAudio.surahNo}-${playingAudio.ayat}-${Math.floor(timeSeconds)}-${Date.now()}`,
      surahNo: playingAudio.surahNo,
      surahName: playingAudio.surahName,
      ayatNo: playingAudio.ayat,
      isFullSurah: !!playingAudio.isFullSurah,
      qariCode: selectedQari,
      timeSeconds,
      label,
      savedAt: Date.now(),
    };
    setAudioBookmarks((prev) => {
      const next = [entry, ...prev];
      saveAudioBookmarks(next);
      return next;
    });
  };

  const handleDeleteAudioTimestamp = (id: string) => {
    setAudioBookmarks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      saveAudioBookmarks(next);
      return next;
    });
  };

  const handleJumpAudioTimestamp = async (bm: AudioTimestampBookmark) => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    setSelectedQari(bm.qariCode);

    // Jika sedang memutar surat/ayat/mode yang sama, langsung lompat ke detik
    if (
      playingAudio &&
      playingAudio.surahNo === bm.surahNo &&
      playingAudio.ayat === bm.ayatNo &&
      !!playingAudio.isFullSurah === bm.isFullSurah &&
      selectedQari === bm.qariCode
    ) {
      audioEl.currentTime = bm.timeSeconds;
      setAudioCurrentTime(bm.timeSeconds);
      audioEl.playbackRate = playbackSpeed;
      audioEl.play().catch(() => {});
      setIsPlaying(true);
      return;
    }

    let url = "";
    let resolvedFullSurah = bm.isFullSurah;
    let resolvedAyat = bm.ayatNo;
    if (bm.qariCode === "07") {
      const tahaUrl = getMuhammadTahaFullSurahUrl(bm.surahNo);
      if (tahaUrl) {
        url = tahaUrl;
        resolvedFullSurah = true;
        resolvedAyat = 0;
      } else {
        try {
          const res = await fetch(`${API_BASE_ID}/surat/${bm.surahNo}`);
          const json = await res.json();
          const raw = json?.data;
          if (bm.isFullSurah) {
            url = raw?.audioFull?.["05"] || raw?.audioFull?.["04"] || "";
          } else {
            const found = raw?.ayat?.find((a: Ayat) => a.nomorAyat === bm.ayatNo);
            url = found?.audio?.["05"] || found?.audio?.["04"] || "";
          }
        } catch {
          return;
        }
      }
    } else if (surahDetail && surahDetail.nomor === bm.surahNo) {
      if (bm.isFullSurah) {
        url = surahDetail.audioFull?.[bm.qariCode] || surahDetail.audioFull?.["04"] || "";
      } else {
        const foundAyat = surahDetail.ayat.find((a) => a.nomorAyat === bm.ayatNo);
        url = foundAyat?.audio?.[bm.qariCode] || foundAyat?.audio?.["04"] || "";
      }
    } else {
      try {
        const res = await fetch(`${API_BASE_ID}/surat/${bm.surahNo}`);
        const json = await res.json();
        const raw = json?.data;
        if (bm.isFullSurah) {
          url = raw?.audioFull?.[bm.qariCode] || raw?.audioFull?.["04"] || "";
        } else {
          const found = raw?.ayat?.find((a: Ayat) => a.nomorAyat === bm.ayatNo);
          url = found?.audio?.[bm.qariCode] || found?.audio?.["04"] || "";
        }
      } catch {
        return;
      }
    }

    if (!url) return;
    audioEl.pause();
    pendingSeekRef.current = bm.timeSeconds;
    audioEl.src = url;
    audioEl.playbackRate = playbackSpeed;
    setAudioCurrentTime(bm.timeSeconds);
    setPlayingAudio({
      ayat: resolvedAyat,
      url,
      surahNo: bm.surahNo,
      surahName: bm.surahName,
      isFullSurah: resolvedFullSurah,
    });
    audioEl.play().catch(() => {});
    setIsPlaying(true);
  };

  const handleChangePlaybackSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleCycleRepeat = () => {
    setRepeatMode((prev) =>
      prev === "auto" ? "loop" : prev === "loop" ? "once" : "auto"
    );
  };

  const handleSeekAudio = (time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setAudioCurrentTime(time);
  };

  const handleSkipAyat = (delta: -1 | 1) => {
    if (!surahDetail || !playingAudio || playingAudio.isFullSurah) return;
    const target = surahDetail.ayat.find(
      (a) => a.nomorAyat === playingAudio.ayat + delta
    );
    if (target) toggleAudio(target);
  };

  const handlePlayAyatNo = useCallback(
    (ayatNo: number) => {
      if (!surahDetail) return;
      const target = surahDetail.ayat.find((a) => a.nomorAyat === ayatNo);
      if (target) toggleAudio(target);
    },
    [surahDetail, toggleAudio]
  );

  useEffect(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;

    const handleTimeUpdate = () => setAudioCurrentTime(audioEl.currentTime || 0);
    const handleMetadata = () => {
      setAudioDuration(audioEl.duration || 0);
      if (pendingSeekRef.current !== null && Number.isFinite(audioEl.duration)) {
        const clamped = Math.min(pendingSeekRef.current, Math.max(0, audioEl.duration - 0.1));
        audioEl.currentTime = clamped;
        setAudioCurrentTime(clamped);
        pendingSeekRef.current = null;
      }
    };
    const handleEnded = () => {
      // Prioritas 1: A-B range loop untuk hafalan/murajaah
      if (
        rangeLoop?.active &&
        surahDetail &&
        playingAudio &&
        !playingAudio.isFullSurah &&
        rangeLoop.surahNo === surahDetail.nomor
      ) {
        if (playingAudio.ayat >= rangeLoop.endAyat || playingAudio.ayat < rangeLoop.startAyat) {
          const loopStart = surahDetail.ayat.find(
            (a) => a.nomorAyat === rangeLoop.startAyat
          );
          if (loopStart) {
            setTimeout(() => toggleAudio(loopStart), 300);
            return;
          }
        } else {
          const nextInRange = surahDetail.ayat.find(
            (a) => a.nomorAyat === playingAudio.ayat + 1
          );
          if (nextInRange) {
            setTimeout(() => toggleAudio(nextInRange), 300);
            return;
          }
        }
      }

      if (repeatMode === "loop") {
        audioEl.currentTime = 0;
        audioEl.playbackRate = playbackSpeed;
        audioEl.play().catch(() => {});
        setIsPlaying(true);
        return;
      }
      setIsPlaying(false);
      if (repeatMode === "auto" && surahDetail && playingAudio && !playingAudio.isFullSurah) {
        const nextAyat = surahDetail.ayat.find(
          (a) => a.nomorAyat === playingAudio.ayat + 1
        );
        if (nextAyat) {
          setTimeout(() => toggleAudio(nextAyat), 350);
        }
      }
    };

    audioEl.addEventListener("timeupdate", handleTimeUpdate);
    audioEl.addEventListener("loadedmetadata", handleMetadata);
    audioEl.addEventListener("durationchange", handleMetadata);
    audioEl.addEventListener("ended", handleEnded);
    return () => {
      audioEl.removeEventListener("timeupdate", handleTimeUpdate);
      audioEl.removeEventListener("loadedmetadata", handleMetadata);
      audioEl.removeEventListener("durationchange", handleMetadata);
      audioEl.removeEventListener("ended", handleEnded);
    };
  }, [playingAudio, rangeLoop, repeatMode, playbackSpeed, surahDetail, toggleAudio]);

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

  const handleToggleSavedBookmark = (ayat: Ayat) => {
    if (!surahDetail) return;
    const snippet = (ayat.teksIndonesia || ayat.teksEnglish || "").slice(0, 120);
    setSavedBookmarks((prev) =>
      toggleBookmarkEntry(prev, {
        surahNo: surahDetail.nomor,
        surahName: surahDetail.namaLatin,
        ayatNo: ayat.nomorAyat,
        snippet,
      })
    );
  };

  const handleRemoveBookmark = (surahNo: number, ayatNo: number) => {
    setSavedBookmarks((prev) => {
      const next = prev.filter((b) => !(b.surahNo === surahNo && b.ayatNo === ayatNo));
      saveBookmarks(next);
      return next;
    });
  };

  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCity.trim()) {
      fetchPrayerTimesByCity(searchCity.trim(), true);
      setSearchCity("");
    }
  };

  const closeAudioPlayer = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
    setPlayingAudio(null);
    setAudioCurrentTime(0);
    setAudioDuration(0);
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

  const nextPrayer = getNextPrayer(prayerTimes, currentTime);

  return (
    <div className="min-h-screen bg-[#FAF7F0] dark:bg-[#101311] text-[#1C1917] dark:text-[#EFE9DA] selection:bg-[#EAE1CE] dark:selection:bg-[#2E3830] transition-colors">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 inset-x-0 z-50 bg-[#FAF7F0]/95 dark:bg-[#101311]/95 backdrop-blur-md border-b border-[#E5DEC9] dark:border-[#242B26]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            onClick={() => {
              setActiveSection("quran");
              setSurahDetail(null);
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#1C1917] dark:text-[#EFE9DA] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nurul Qur&apos;an
          </button>

          {/* Zone 2: Concise Navigation Links (single-line text links) */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#57534E] dark:text-[#A8A29E]"
          >
            <button
              onClick={() => {
                setActiveSection("quran");
                setSurahDetail(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                activeSection === "quran"
                  ? "text-[#14532D] dark:text-[#6EE7B7] border-b-2 border-[#14532D] dark:border-[#6EE7B7] font-semibold"
                  : "hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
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
                  ? "text-[#14532D] dark:text-[#6EE7B7] border-b-2 border-[#14532D] dark:border-[#6EE7B7] font-semibold"
                  : "hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
              }`}
            >
              Pencarian
            </button>
            <button
              onClick={() => {
                setActiveSection("doa");
                setSurahDetail(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                activeSection === "doa"
                  ? "text-[#14532D] dark:text-[#6EE7B7] border-b-2 border-[#14532D] dark:border-[#6EE7B7] font-semibold"
                  : "hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
              }`}
            >
              Doa
            </button>
            <button
              onClick={() => {
                setActiveSection("ibadah");
                setSurahDetail(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                activeSection === "ibadah"
                  ? "text-[#14532D] dark:text-[#6EE7B7] border-b-2 border-[#14532D] dark:border-[#6EE7B7] font-semibold"
                  : "hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
              }`}
            >
              Ibadah
            </button>
            <button
              onClick={() => {
                setActiveSection("tajwid");
                setSurahDetail(null);
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                activeSection === "tajwid"
                  ? "text-[#14532D] dark:text-[#6EE7B7] border-b-2 border-[#14532D] dark:border-[#6EE7B7] font-semibold"
                  : "hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
              }`}
            >
              Tajwid
            </button>
            <button
              onClick={() => scrollToSectionId("progres-tilawah")}
              className="whitespace-nowrap shrink-0 hover:text-[#1C1917] dark:hover:text-[#EFE9DA] transition-colors cursor-pointer pb-0.5"
            >
              Target Khatam
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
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
        <div className="lg:hidden border-t border-[#ECE5D5] dark:border-[#242B26] px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
          <button
            onClick={() => {
              setActiveSection("quran");
              setSurahDetail(null);
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === "quran" ? "text-[#14532D] dark:text-[#6EE7B7]" : ""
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
              activeSection === "semantic" ? "text-[#14532D] dark:text-[#6EE7B7]" : ""
            }`}
          >
            <Sparkles size={12} />
            <span>Pencarian</span>
          </button>
          <button
            onClick={() => {
              setActiveSection("doa");
              setSurahDetail(null);
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === "doa" ? "text-[#14532D] dark:text-[#6EE7B7]" : ""
            }`}
          >
            Doa
          </button>
          <button
            onClick={() => {
              setActiveSection("ibadah");
              setSurahDetail(null);
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
              activeSection === "ibadah" ? "text-[#14532D] dark:text-[#6EE7B7]" : ""
            }`}
          >
            <Compass size={12} />
            <span>Ibadah</span>
          </button>
          <button
            onClick={() => {
              setActiveSection("tajwid");
              setSurahDetail(null);
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === "tajwid" ? "text-[#14532D] dark:text-[#6EE7B7]" : ""
            }`}
          >
            Tajwid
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
          ) : activeSection === "ibadah" ? (
            <motion.div
              key="ibadah-section"
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <IbadahHubSection
                savedLocation={savedLocation}
                onRequestGps={handleUseGps}
                locatingGps={locatingGps}
                gpsError={gpsError}
              />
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
                readerSettings={readerSettings}
                onUpdateReaderSettings={handleUpdateReaderSettings}
                focusMode={focusMode}
                onToggleFocusMode={() => setFocusMode((v) => !v)}
                rangeLoop={rangeLoop}
                onSetRangeLoop={setRangeLoop}
                onPlayAyatNo={handlePlayAyatNo}
                selectedQari={selectedQari}
                setSelectedQari={setSelectedQari}
                playingAudio={playingAudio}
                isPlaying={isPlaying}
                onToggleAudio={toggleAudio}
                onPlayFullSurah={playFullSurah}
                onBookmarkAyat={handleBookmarkAyat}
                lastRead={lastRead}
                savedBookmarks={savedBookmarks}
                onToggleSavedBookmark={handleToggleSavedBookmark}
                onOpenBookmarksDrawer={() => setShowBookmarksDrawer(true)}
                tilawahProgress={tilawahProgress}
                onToggleAyatRead={handleToggleAyatRead}
                onMarkSurahRead={handleMarkSurahRead}
                onBack={() => {
                  setFocusMode(false);
                  setSurahDetail(null);
                }}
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
              {/* Compact Workspace Utilities Strip (Dark Mode, Saved Bookmarks, PWA Install) */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-[#78716C] dark:text-[#A8A29E]">
                  <span>{locationName}</span>
                  {hijriDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#8C6A2E] dark:text-[#E6C78B]">
                        {hijriDate.formatted}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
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

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBookmarksDrawer(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#1D231E] text-[#1C1917] dark:text-[#EFE9DA] font-semibold hover:bg-[#EAE1CE] dark:hover:bg-[#28302A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Bookmark size={13} className="text-[#14532D] dark:text-[#6EE7B7]" />
                    <span className="tabular-nums">Penanda ({savedBookmarks.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleAppDark}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#1D231E] text-[#1C1917] dark:text-[#EFE9DA] font-semibold hover:bg-[#EAE1CE] dark:hover:bg-[#28302A] transition-colors cursor-pointer whitespace-nowrap"
                    aria-label={appDark ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
                  >
                    {appDark ? <Sun size={13} className="text-[#E6C78B]" /> : <Moon size={13} />}
                    <span>{appDark ? "Terang" : "Gelap"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowBackupModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#1D231E] text-[#1C1917] dark:text-[#EFE9DA] font-semibold hover:bg-[#EAE1CE] dark:hover:bg-[#28302A] transition-colors cursor-pointer whitespace-nowrap"
                    title="Ekspor atau impor cadangan data JSON"
                  >
                    <HardDriveDownload size={13} className="text-[#8C6A2E] dark:text-[#E6C78B]" />
                    <span>Cadangan</span>
                  </button>

                  <PWAInstallButton compact />
                </div>
              </div>

              {/* Hero & Prayer Times Asymmetric Split */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                <section className="lg:col-span-2 bg-[#143D2B] text-[#FAF7F0] rounded-2xl p-7 md:p-10 flex flex-col justify-between gap-8 border border-[#1E523B]">
                  <div className="space-y-6">
                    <div className="text-xs font-medium tracking-wide text-[#D6CEBE]">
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
                      {hijriDate && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-[#E6C78B]">{hijriDate.formatted}</span>
                        </>
                      )}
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
                          Mushaf standar LPMQ Isep Misbah dilengkapi tajwid interaktif, tafsir Kemenag, audio murajaah, serta target khatam harian.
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

                {/* Prayer Times Archival Card with Hijri Date, Countdown & GPS */}
                <aside
                  id="jadwal-shalat"
                  className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-3 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
                          Jadwal Shalat
                        </h2>
                        <p className="text-xs text-[#78716C] dark:text-[#A8A29E] truncate">
                          {locationName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleUseGps}
                        disabled={locatingGps}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] text-[11px] font-semibold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                        title="Gunakan lokasi GPS saat ini"
                        aria-label="Gunakan GPS"
                      >
                        {locatingGps ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <LocateFixed size={13} />
                        )}
                        <span>GPS</span>
                      </button>
                    </div>

                    <form onSubmit={handleCitySearch} className="relative">
                      <input
                        type="text"
                        placeholder="Ganti kota (mis. Bandung, Surabaya)..."
                        value={searchCity}
                        onChange={(e) => setSearchCity(e.target.value)}
                        className="w-full bg-[#F3EDE0] dark:bg-[#232924] border border-[#DFD5C0] dark:border-[#343C35] text-xs py-1.5 pl-3 pr-8 rounded-lg outline-none focus:border-[#14532D] text-[#1C1917] dark:text-[#EFE9DA] placeholder:text-[#78716C]"
                      />
                      <button
                        type="submit"
                        aria-label="Cari kota jadwal shalat"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] dark:hover:text-[#EFE9DA] cursor-pointer"
                      >
                        <Search size={13} />
                      </button>
                    </form>

                    {gpsError && (
                      <p className="text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">{gpsError}</p>
                    )}

                    {nextPrayer && (
                      <div className="bg-[#14532D] dark:bg-[#133325] text-[#FAF7F0] rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#DCE7DF]">
                          Menuju {nextPrayer.label}
                        </span>
                        <span className="font-bold tabular-nums text-[#E6C78B]">
                          {nextPrayer.countdown}
                        </span>
                      </div>
                    )}
                  </div>

                  {prayerTimes ? (
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { key: "Imsak", label: "Imsak", time: prayerTimes.Imsak },
                        { key: "Fajr", label: "Subuh", time: prayerTimes.Fajr },
                        { key: "Dhuhr", label: "Dzuhur", time: prayerTimes.Dhuhr },
                        { key: "Asr", label: "Ashar", time: prayerTimes.Asr },
                        { key: "Maghrib", label: "Maghrib", time: prayerTimes.Maghrib },
                        { key: "Isha", label: "Isya", time: prayerTimes.Isha },
                      ].map((p) => {
                        const isNext = nextPrayer?.key === p.key;
                        return (
                          <div
                            key={p.key}
                            className={`px-3 py-2 rounded-xl flex items-center justify-between gap-2 border transition-colors ${
                              isNext
                                ? "bg-[#ECFDF5] dark:bg-[#133325] border-[#14532D] dark:border-[#34D399]"
                                : "bg-[#F5EFE2] dark:bg-[#202621] border-[#E7DEC8] dark:border-[#2E362F]"
                            }`}
                          >
                            <span
                              className={`text-xs font-medium ${
                                isNext
                                  ? "text-[#14532D] dark:text-[#6EE7B7] font-semibold"
                                  : "text-[#57534E] dark:text-[#A8A29E]"
                              }`}
                            >
                              {p.label}
                            </span>
                            <span className="text-sm font-bold text-[#1C1917] dark:text-[#EFE9DA] tabular-nums">
                              {p.time}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-xs text-[#78716C] dark:text-[#A8A29E] py-8">
                      Memuat jadwal shalat...
                    </div>
                  )}
                </aside>
              </div>

              {/* Daily Tilawah & Khatam Tracker */}
              <TilawahTracker
                progress={tilawahProgress}
                onUpdateTarget={handleUpdateDailyTarget}
                onLogManualAyahs={handleLogManualAyahs}
                onResetProgress={handleResetTilawah}
              />

              {/* Daily Verse Inspiration */}
              {dailyInspiration && (
                <section className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl px-6 py-6 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
                  <div className="space-y-2.5 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E] dark:text-[#E6C78B]">
                      Renungan Ayat Hari Ini · {dailyInspiration.source}
                    </p>
                    {dailyInspiration.arabic && (
                      <p className="mushaf-font text-2xl md:text-[28px] text-[#1C1917] dark:text-[#EFE9DA] leading-loose text-right">
                        {dailyInspiration.arabic}
                      </p>
                    )}
                    <p className="text-sm md:text-[15px] text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
                      &ldquo;{dailyInspiration.text}&rdquo;
                    </p>
                  </div>
                  <button
                    onClick={() => fetchDailyInspiration(quranLang)}
                    className="self-start md:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F3EDE0] dark:bg-[#232924] text-xs font-semibold text-[#1C1917] dark:text-[#EFE9DA] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] transition-colors cursor-pointer shrink-0"
                    title="Ganti ayat inspirasi"
                  >
                    <RefreshCw size={14} />
                    <span>Ayat Lain</span>
                  </button>
                </section>
              )}

              {/* Surah & Juz Directory */}
              <section className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DEC9] dark:border-[#2C332D] pb-4">
                  <div className="space-y-2.5">
                    <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
                      {quranBrowseMode === "juz"
                        ? quranLang === "en"
                          ? "30 Juz Index"
                          : "Daftar 30 Juz Al-Qur'an"
                        : quranLang === "en"
                        ? "Surah Index"
                        : "Daftar Surat Al-Qur'an"}
                    </h2>
                    <div
                      className="inline-flex bg-[#EFE8D6] dark:bg-[#1D231E] p-1 rounded-lg"
                      role="tablist"
                      aria-label="Mode jelajah Al-Qur'an"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={quranBrowseMode === "surah"}
                        onClick={() => setQuranBrowseMode("surah")}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          quranBrowseMode === "surah"
                            ? "bg-[#FCF9F2] dark:bg-[#14532D] text-[#14532D] dark:text-[#FAF7F0]"
                            : "text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
                        }`}
                      >
                        {quranLang === "en" ? "By Surah (114)" : "Daftar Surat (114)"}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={quranBrowseMode === "juz"}
                        onClick={() => setQuranBrowseMode("juz")}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          quranBrowseMode === "juz"
                            ? "bg-[#FCF9F2] dark:bg-[#14532D] text-[#14532D] dark:text-[#FAF7F0]"
                            : "text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
                        }`}
                      >
                        {quranLang === "en" ? "By Juz (30)" : "Daftar Juz (30)"}
                      </button>
                    </div>
                  </div>

                  {quranBrowseMode === "surah" && (
                    <div className="flex flex-wrap items-center gap-3">
                      {/* Language Segmented Control (Indonesia / English) */}
                      <div
                        className="flex bg-[#EFE8D6] dark:bg-[#1D231E] p-1 rounded-lg"
                        role="group"
                        aria-label="Pilih bahasa Al-Qur'an"
                      >
                        <button
                          onClick={() => handleChangeLang("id")}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            quranLang === "id"
                              ? "bg-[#FCF9F2] dark:bg-[#14532D] text-[#14532D] dark:text-[#FAF7F0]"
                              : "text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
                          }`}
                        >
                          Indonesia
                        </button>
                        <button
                          onClick={() => handleChangeLang("en")}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            quranLang === "en"
                              ? "bg-[#FCF9F2] dark:bg-[#14532D] text-[#14532D] dark:text-[#FAF7F0]"
                              : "text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
                          }`}
                        >
                          English
                        </button>
                      </div>

                      <div className="flex bg-[#EFE8D6] dark:bg-[#1D231E] p-1 rounded-lg">
                        {(["Semua", "Mekah", "Madinah"] as const).map((rev) => (
                          <button
                            key={rev}
                            onClick={() => setRevelationFilter(rev)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              revelationFilter === rev
                                ? "bg-[#FCF9F2] dark:bg-[#14532D] text-[#14532D] dark:text-[#FAF7F0]"
                                : "text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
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
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] dark:text-[#A8A29E]"
                        />
                        <input
                          type="text"
                          placeholder={quranLang === "en" ? "Search surah or number..." : "Cari surat atau nomor..."}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#DFD5C0] dark:border-[#313832] text-[#1C1917] dark:text-[#EFE9DA] placeholder:text-[#78716C] py-2 pl-10 pr-4 rounded-xl w-full sm:w-64 text-sm outline-none focus:border-[#14532D] transition-colors"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {quranBrowseMode === "surah" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredSurahs.map((s) => (
                      <button
                        key={s.nomor}
                        onClick={() => loadSurahDetail(s.nomor)}
                        className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] p-5 rounded-2xl text-left hover:border-[#C9A96E] dark:hover:border-[#8F723B] hover:bg-[#FAF4E8] dark:hover:bg-[#1F2520] transition-colors group flex items-center justify-between gap-4 cursor-pointer"
                      >
                        <span className="flex items-center gap-4 min-w-0">
                          <span className="w-10 h-10 bg-[#F3EDE0] dark:bg-[#232924] text-[#57534E] dark:text-[#D6D0C4] rounded-xl flex items-center justify-center font-bold text-xs tabular-nums group-hover:bg-[#14532D] group-hover:text-[#FAF7F0] transition-colors shrink-0">
                            {s.nomor}
                          </span>
                          <span className="block min-w-0">
                            <span className="block font-semibold text-base text-[#1C1917] dark:text-[#EFE9DA] truncate">
                              {s.namaLatin}
                            </span>
                            <span className="block text-xs text-[#78716C] dark:text-[#A8A29E] truncate">
                              {s.arti} ·{" "}
                              <span className="tabular-nums">
                                {s.jumlahAyat} {quranLang === "en" ? "Ayahs" : "Ayat"}
                              </span>
                            </span>
                          </span>
                        </span>
                        <span className="mushaf-font text-2xl text-[#57534E] dark:text-[#D6D0C4] group-hover:text-[#14532D] dark:group-hover:text-[#6EE7B7] transition-colors shrink-0">
                          {s.nama}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {JUZ_LIST.map((j) => (
                      <button
                        key={j.juz}
                        type="button"
                        onClick={() => loadSurahDetail(j.startSurah, j.startAyat)}
                        className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] p-5 rounded-2xl text-left hover:border-[#C9A96E] dark:hover:border-[#8F723B] hover:bg-[#FAF4E8] dark:hover:bg-[#1F2520] transition-colors group flex items-center justify-between gap-4 cursor-pointer"
                      >
                        <span className="flex items-center gap-4 min-w-0">
                          <span className="w-10 h-10 bg-[#F3EDE0] dark:bg-[#232924] text-[#8C6A2E] dark:text-[#E6C78B] rounded-xl flex items-center justify-center font-bold text-xs tabular-nums group-hover:bg-[#14532D] group-hover:text-[#FAF7F0] transition-colors shrink-0">
                            {j.juz}
                          </span>
                          <span className="block min-w-0">
                            <span className="block font-semibold text-base text-[#1C1917] dark:text-[#EFE9DA] truncate">
                              Juz {j.juz}
                            </span>
                            <span className="block text-xs text-[#78716C] dark:text-[#A8A29E] truncate tabular-nums">
                              {j.startSurahName}:{j.startAyat} – {j.endSurahName}:{j.endAyat}
                            </span>
                          </span>
                        </span>
                        <span className="mushaf-font text-2xl text-[#57534E] dark:text-[#D6D0C4] group-hover:text-[#14532D] dark:group-hover:text-[#6EE7B7] transition-colors shrink-0">
                          {j.arabicTitle}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-24 mb-28 px-6">
        <div className="max-w-2xl mx-auto text-center pt-10 border-t border-[#E5DEC9] dark:border-[#2C332D] space-y-4">
          <p className="font-display text-xl md:text-2xl italic text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
            &ldquo;Cahaya Al-Qur&apos;an ini didedikasikan dengan sepenuh cinta untuk keteduhan hatiku,{" "}
            <span className="font-semibold not-italic text-[#14532D] dark:text-[#6EE7B7]">Nikmatus Sholikah</span>, serta pelita masa depanku,{" "}
            <span className="font-semibold not-italic text-[#14532D] dark:text-[#6EE7B7]">Altaïr Ibnu Sina</span>.&rdquo;
          </p>
          <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">
            © 2026 Nurul Qur&apos;an Digital · Dari hati seorang ayah untuk keluarga kecilnya
          </p>
        </div>
      </footer>

      {/* Multi-Bookmark Slide-over Drawer */}
      <BookmarksDrawer
        isOpen={showBookmarksDrawer}
        bookmarks={savedBookmarks}
        lastRead={lastRead}
        onJump={(surahNo, ayatNo) => loadSurahDetail(surahNo, ayatNo)}
        onRemove={handleRemoveBookmark}
        onClose={() => setShowBookmarksDrawer(false)}
      />

      {/* Local JSON Backup Modal */}
      <BackupModal
        isOpen={showBackupModal}
        onClose={() => setShowBackupModal(false)}
        onRestored={handleRestoredBackup}
      />

      {/* Enhanced Floating Audio Player Bar */}
      {playingAudio && (
        <AudioPlayerBar
          playingAudio={playingAudio}
          qariName={activeQariName}
          isPlaying={isPlaying}
          repeatMode={repeatMode}
          playbackSpeed={playbackSpeed}
          currentTime={audioCurrentTime}
          duration={audioDuration}
          rangeLoop={rangeLoop}
          audioBookmarks={audioBookmarks}
          onSaveTimestamp={handleSaveAudioTimestamp}
          onJumpTimestamp={handleJumpAudioTimestamp}
          onDeleteTimestamp={handleDeleteAudioTimestamp}
          onTogglePlay={() => {
            if (!audioRef.current) return;
            if (isPlaying) {
              audioRef.current.pause();
              setIsPlaying(false);
            } else {
              audioRef.current.playbackRate = playbackSpeed;
              audioRef.current.play().catch(() => {});
              setIsPlaying(true);
            }
          }}
          onPrevAyat={() => handleSkipAyat(-1)}
          onNextAyat={() => handleSkipAyat(1)}
          onCycleRepeat={handleCycleRepeat}
          onChangeSpeed={handleChangePlaybackSpeed}
          onSeek={handleSeekAudio}
          onClose={closeAudioPlayer}
        />
      )}
    </div>
  );
}