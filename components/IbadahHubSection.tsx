"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Hand,
  List,
  LocateFixed,
  Moon,
  RotateCcw,
  Sun,
  Layers,
  Vibrate,
} from "lucide-react";
import { DzikirPeriod, getDzikirByPeriod } from "@/lib/dzikir";
import { SavedLocation } from "@/lib/types";
import { getLocalDateKey } from "@/lib/tilawah";

const DZIKIR_STORAGE_KEY = "quran_dzikir_progress_v1";
const TASBIH_STORAGE_KEY = "quran_tasbih_v1";

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

const TASBIH_PHRASES = [
  { label: "Subhanallah", arabic: "سُبْحَانَ اللهِ" },
  { label: "Alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ" },
  { label: "Allahu Akbar", arabic: "اللهُ أَكْبَرُ" },
  { label: "Astaghfirullah", arabic: "أَسْتَغْفِرُ اللهَ" },
  { label: "Laa ilaaha illallah", arabic: "لَا إِلَهَ إِلَّا اللهُ" },
];

type IbadahTab = "dzikir" | "qibla" | "tasbih";

interface IbadahHubSectionProps {
  savedLocation: SavedLocation;
  onRequestGps: () => void;
  locatingGps: boolean;
  gpsError: string | null;
}

interface StoredDzikirProgress {
  date: string;
  counts: Record<string, number>;
}

interface StoredTasbihState {
  count: number;
  rounds: number;
  target: number; // 0 = bebas
  phraseIndex: number;
  customPhrase: string;
  vibrate: boolean;
}

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number) {
  return (rad * 180) / Math.PI;
}

function computeQiblaBearing(lat: number, lng: number): number {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const dLambda = toRad(KAABA_LNG - lng);
  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const deg = (toDeg(Math.atan2(y, x)) + 360) % 360;
  return Number(deg.toFixed(1));
}

function computeDistanceKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRad(KAABA_LAT - lat);
  const dLng = toRad(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat)) *
      Math.cos(toRad(KAABA_LAT)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function getCardinalLabel(deg: number): string {
  const dirs = ["U", "TL", "T", "TG", "S", "BD", "B", "BL"];
  return dirs[Math.round(deg / 45) % 8];
}

export default function IbadahHubSection({
  savedLocation,
  onRequestGps,
  locatingGps,
  gpsError,
}: IbadahHubSectionProps) {
  const [activeTab, setActiveTab] = useState<IbadahTab>("dzikir");

  // --- Dzikir Pagi & Petang state ---
  const [period, setPeriod] = useState<DzikirPeriod>("pagi");
  const [dzikirMode, setDzikirMode] = useState<"guided" | "list">("guided");
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);
  const [dzikirCounts, setDzikirCounts] = useState<Record<string, number>>({});

  // --- Tasbih state ---
  const [tasbih, setTasbih] = useState<StoredTasbihState>({
    count: 0,
    rounds: 0,
    target: 33,
    phraseIndex: 0,
    customPhrase: "",
    vibrate: true,
  });

  // --- Qibla compass state ---
  const [heading, setHeading] = useState<number | null>(null);
  const [sensorStatus, setSensorStatus] = useState<
    "idle" | "active" | "denied" | "unsupported"
  >("idle");
  const listenerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  // Hydrate initial saved period/progress/tasbih
  useEffect(() => {
    const today = getLocalDateKey();
    const hour = new Date().getHours();
    const defaultPeriod: DzikirPeriod = hour >= 15 || hour < 3 ? "petang" : "pagi";

    let loadedDzikir: Record<string, number> = {};
    try {
      const raw = localStorage.getItem(DZIKIR_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredDzikirProgress;
        if (parsed.date === today && parsed.counts && typeof parsed.counts === "object") {
          loadedDzikir = parsed.counts;
        }
      }
    } catch {}

    let loadedTasbih: StoredTasbihState | null = null;
    try {
      const raw = localStorage.getItem(TASBIH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredTasbihState>;
        if (typeof parsed.count === "number") {
          loadedTasbih = {
            count: parsed.count,
            rounds: typeof parsed.rounds === "number" ? parsed.rounds : 0,
            target: typeof parsed.target === "number" ? parsed.target : 33,
            phraseIndex: typeof parsed.phraseIndex === "number" ? parsed.phraseIndex : 0,
            customPhrase: typeof parsed.customPhrase === "string" ? parsed.customPhrase : "",
            vibrate: typeof parsed.vibrate === "boolean" ? parsed.vibrate : true,
          };
        }
      }
    } catch {}

    queueMicrotask(() => {
      setPeriod(defaultPeriod);
      setDzikirCounts(loadedDzikir);
      if (loadedTasbih) setTasbih(loadedTasbih);
    });
  }, []);

  // Cleanup orientation listener on unmount
  useEffect(() => {
    return () => {
      if (listenerRef.current && typeof window !== "undefined") {
        window.removeEventListener("deviceorientationabsolute", listenerRef.current);
        window.removeEventListener("deviceorientation", listenerRef.current);
      }
    };
  }, []);

  const persistDzikir = (next: Record<string, number>) => {
    setDzikirCounts(next);
    try {
      const payload: StoredDzikirProgress = {
        date: getLocalDateKey(),
        counts: next,
      };
      localStorage.setItem(DZIKIR_STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  };

  const persistTasbih = (next: StoredTasbihState) => {
    setTasbih(next);
    try {
      localStorage.setItem(TASBIH_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const dzikirDeck = useMemo(() => getDzikirByPeriod(period), [period]);
  const safeStepIndex = Math.min(stepIndex, Math.max(0, dzikirDeck.length - 1));
  const currentDzikir = dzikirDeck[safeStepIndex];

  const completedDzikirCount = useMemo(
    () =>
      dzikirDeck.filter((item) => (dzikirCounts[`${period}:${item.id}`] ?? 0) >= item.target)
        .length,
    [dzikirDeck, dzikirCounts, period]
  );

  const handleTapDzikir = (itemId: string, target: number) => {
    const key = `${period}:${itemId}`;
    const current = dzikirCounts[key] ?? 0;
    const nextVal = Math.min(target, current + 1);
    const nextMap = { ...dzikirCounts, [key]: nextVal };
    persistDzikir(nextMap);

    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(nextVal >= target ? [25, 40, 25] : 12);
    }

    if (autoAdvance && dzikirMode === "guided" && nextVal >= target && safeStepIndex < dzikirDeck.length - 1) {
      setTimeout(() => {
        setStepIndex((i) => Math.min(i + 1, dzikirDeck.length - 1));
      }, 360);
    }
  };

  const handleResetDzikirPeriod = () => {
    const nextMap = { ...dzikirCounts };
    for (const item of dzikirDeck) {
      delete nextMap[`${period}:${item.id}`];
    }
    persistDzikir(nextMap);
    setStepIndex(0);
  };

  // --- Tasbih handlers ---
  const handleTapTasbih = () => {
    const nextCount = tasbih.count + 1;
    if (tasbih.target > 0 && nextCount >= tasbih.target) {
      if (tasbih.vibrate && typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate([30, 50, 30]);
      }
      persistTasbih({
        ...tasbih,
        count: 0,
        rounds: tasbih.rounds + 1,
      });
    } else {
      if (tasbih.vibrate && typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(14);
      }
      persistTasbih({ ...tasbih, count: nextCount });
    }
  };

  const handleResetTasbih = () => {
    persistTasbih({ ...tasbih, count: 0, rounds: 0 });
  };

  // --- Qibla compass sensor ---
  const coords =
    savedLocation.mode === "coords"
      ? { lat: savedLocation.latitude, lng: savedLocation.longitude, label: savedLocation.name }
      : { lat: -6.2088, lng: 106.8456, label: "Jakarta (Default)" };

  const qiblaBearing = computeQiblaBearing(coords.lat, coords.lng);
  const distanceKm = computeDistanceKm(coords.lat, coords.lng);
  const dialRotation = heading !== null ? (qiblaBearing - heading + 360) % 360 : qiblaBearing;
  const isAligned = heading !== null && (dialRotation <= 6 || dialRotation >= 354);

  const enableCompassSensor = async () => {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setSensorStatus("unsupported");
      return;
    }

    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (typeof DOE.requestPermission === "function") {
      try {
        const res = await DOE.requestPermission();
        if (res !== "granted") {
          setSensorStatus("denied");
          return;
        }
      } catch {
        setSensorStatus("denied");
        return;
      }
    }

    if (listenerRef.current) {
      window.removeEventListener("deviceorientationabsolute", listenerRef.current);
      window.removeEventListener("deviceorientation", listenerRef.current);
    }

    const handler = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof webkitHeading === "number" && Number.isFinite(webkitHeading)) {
        setHeading(webkitHeading);
        setSensorStatus("active");
      } else if (typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        setHeading((360 - e.alpha) % 360);
        setSensorStatus("active");
      }
    };

    listenerRef.current = handler;
    window.addEventListener("deviceorientationabsolute", handler, true);
    window.addEventListener("deviceorientation", handler, true);
    setSensorStatus("active");
  };

  const activePhrase =
    tasbih.phraseIndex === -1 && tasbih.customPhrase.trim()
      ? { label: tasbih.customPhrase.trim(), arabic: "" }
      : TASBIH_PHRASES[Math.max(0, Math.min(tasbih.phraseIndex, TASBIH_PHRASES.length - 1))];

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DEC9] dark:border-[#2C332D] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E] dark:text-[#E6C78B] mb-2">
            Pendamping Ibadah Harian
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
            Dzikir, Kiblat &amp; Tasbih
          </h2>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E] mt-2 max-w-2xl leading-relaxed">
            Panduan Dzikir Pagi &amp; Petang terarah, kompas arah kiblat akurat, serta tasbih digital yang tersimpan otomatis di perangkat Anda.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#F3EDE0] dark:bg-[#1E241F] border border-[#E5DEC9] dark:border-[#2C332D] shrink-0">
          {(
            [
              { id: "dzikir", label: "Pagi & Petang", icon: Sun },
              { id: "qibla", label: "Arah Kiblat", icon: Compass },
              { id: "tasbih", label: "Tasbih", icon: Hand },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === id
                  ? "bg-[#14532D] text-[#FAF7F0] shadow-xs"
                  : "text-[#44403C] dark:text-[#D6D0C4] hover:text-[#1C1917] dark:hover:text-[#EFE9DA]"
              }`}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: GUIDED DZIKIR PAGI & PETANG */}
      {activeTab === "dzikir" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPeriod("pagi");
                  setStepIndex(0);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  period === "pagi"
                    ? "bg-[#B08840] text-white"
                    : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4]"
                }`}
              >
                <Sun size={14} />
                <span>Dzikir Pagi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPeriod("petang");
                  setStepIndex(0);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  period === "petang"
                    ? "bg-[#143D2B] text-[#E6C78B]"
                    : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4]"
                }`}
              >
                <Moon size={14} />
                <span>Dzikir Petang</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="tabular-nums font-semibold text-[#57534E] dark:text-[#A8A29E] mr-1">
                {completedDzikirCount}/{dzikirDeck.length} selesai
              </span>
              <button
                type="button"
                onClick={() => setDzikirMode((m) => (m === "guided" ? "list" : "guided"))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] font-semibold cursor-pointer"
              >
                {dzikirMode === "guided" ? <List size={14} /> : <Layers size={14} />}
                <span>{dzikirMode === "guided" ? "Daftar Lengkap" : "Mode Kartu"}</span>
              </button>
              <button
                type="button"
                onClick={handleResetDzikirPeriod}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[#78716C] dark:text-[#A8A29E] hover:bg-[#F3EDE0] dark:hover:bg-[#232924] cursor-pointer"
                title="Reset progres hari ini"
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-2 w-full bg-[#EAE2CF] dark:bg-[#232924] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#14532D] dark:bg-[#34D399] transition-all duration-300"
              style={{
                width: `${Math.round((completedDzikirCount / Math.max(1, dzikirDeck.length)) * 100)}%`,
              }}
            />
          </div>

          {dzikirMode === "guided" && currentDzikir ? (
            <article className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 md:p-9 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#8C6A2E] dark:text-[#E6C78B] tabular-nums">
                    Bacaan {safeStepIndex + 1} dari {dzikirDeck.length} · Dibaca {currentDzikir.target}×
                  </p>
                  <h3 className="font-display text-2xl md:text-3xl font-semibold text-[#1C1917] dark:text-[#EFE9DA] mt-1">
                    {currentDzikir.title}
                  </h3>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoAdvance}
                    onChange={(e) => setAutoAdvance(e.target.checked)}
                    className="accent-[#14532D] w-3.5 h-3.5"
                  />
                  <span>Lanjut otomatis</span>
                </label>
              </div>

              <div className="mushaf-font text-3xl md:text-[36px] leading-[2.4] text-right text-[#1C1917] dark:text-[#EFE9DA] py-2">
                {currentDzikir.arabic}
              </div>

              <div className="space-y-2.5 max-w-4xl">
                <p className="text-sm italic font-medium text-[#14532D] dark:text-[#6EE7B7] leading-relaxed">
                  {currentDzikir.latin}
                </p>
                <p className="text-sm md:text-[15px] text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
                  &ldquo;{currentDzikir.translation}&rdquo;
                </p>
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E] pt-1">
                  {currentDzikir.virtue}
                </p>
              </div>

              {(() => {
                const count = dzikirCounts[`${period}:${currentDzikir.id}`] ?? 0;
                const done = count >= currentDzikir.target;
                return (
                  <div className="pt-5 border-t border-[#EFE9D8] dark:border-[#2C332D] flex flex-col sm:flex-row items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                      disabled={safeStepIndex === 0}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F3EDE0] dark:bg-[#232924] text-xs font-semibold text-[#44403C] dark:text-[#D6D0C4] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft size={15} />
                      <span>Sebelumnya</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTapDzikir(currentDzikir.id, currentDzikir.target)}
                      className={`inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer shadow-sm ${
                        done
                          ? "bg-[#14532D]/15 dark:bg-[#14532D]/35 text-[#14532D] dark:text-[#6EE7B7] border border-[#14532D]/30"
                          : "bg-[#14532D] hover:bg-[#166534] text-[#FAF7F0]"
                      }`}
                    >
                      {done ? <CheckCircle2 size={17} /> : <Hand size={17} />}
                      <span className="tabular-nums">
                        {done
                          ? `Selesai (${count}/${currentDzikir.target})`
                          : `Ketuk Bacaan (${count}/${currentDzikir.target})`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setStepIndex((i) => Math.min(dzikirDeck.length - 1, i + 1))
                      }
                      disabled={safeStepIndex >= dzikirDeck.length - 1}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F3EDE0] dark:bg-[#232924] text-xs font-semibold text-[#44403C] dark:text-[#D6D0C4] disabled:opacity-40 cursor-pointer"
                    >
                      <span>Berikutnya</span>
                      <ChevronRight size={15} />
                    </button>
                  </div>
                );
              })()}
            </article>
          ) : (
            <div className="space-y-4">
              {dzikirDeck.map((item, idx) => {
                const count = dzikirCounts[`${period}:${item.id}`] ?? 0;
                const done = count >= item.target;
                return (
                  <article
                    key={item.id}
                    className={`bg-[#FCF9F2] dark:bg-[#181C19] border rounded-2xl p-6 space-y-4 ${
                      done
                        ? "border-[#14532D]/50 dark:border-[#34D399]/40"
                        : "border-[#E5DEC9] dark:border-[#2C332D]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
                        {idx + 1}. {item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleTapDzikir(item.id, item.target)}
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer tabular-nums ${
                          done
                            ? "bg-[#14532D]/15 dark:bg-[#14532D]/35 text-[#14532D] dark:text-[#6EE7B7]"
                            : "bg-[#14532D] text-[#FAF7F0]"
                        }`}
                      >
                        {done && <CheckCircle2 size={14} />}
                        <span>
                          {count}/{item.target}×
                        </span>
                      </button>
                    </div>
                    <p className="mushaf-font text-2xl leading-[2.3] text-right text-[#1C1917] dark:text-[#EFE9DA]">
                      {item.arabic}
                    </p>
                    <p className="text-xs italic text-[#14532D] dark:text-[#6EE7B7] leading-relaxed">
                      {item.latin}
                    </p>
                    <p className="text-xs sm:text-sm text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
                      &ldquo;{item.translation}&rdquo;
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: QIBLA COMPASS */}
      {activeTab === "qibla" && (
        <div className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 md:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-5">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
                Arah Kiblat ke Masjidil Haram
              </h3>
              <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] mt-1">
                Lokasi acuan: <strong className="text-[#1C1917] dark:text-[#EFE9DA]">{coords.label}</strong>
                {" · "}
                <span className="tabular-nums">
                  {distanceKm.toLocaleString("id-ID")} km dari Ka&apos;bah
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRequestGps}
                disabled={locatingGps}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F3EDE0] dark:bg-[#232924] text-xs font-semibold text-[#1C1917] dark:text-[#EFE9DA] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] cursor-pointer disabled:opacity-60"
              >
                <LocateFixed size={14} />
                <span>{locatingGps ? "Mencari GPS..." : "Perbarui GPS"}</span>
              </button>
              <button
                type="button"
                onClick={enableCompassSensor}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] cursor-pointer"
              >
                <Compass size={14} />
                <span>{sensorStatus === "active" ? "Kompas Aktif" : "Aktifkan Sensor"}</span>
              </button>
            </div>
          </div>

          {gpsError && (
            <p className="text-xs text-[#DC2626] dark:text-[#FCA5A5] text-center">{gpsError}</p>
          )}

          {/* Compass Dial */}
          <div className="flex flex-col items-center gap-6 py-2">
            <div
              className={`relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border-4 flex items-center justify-center transition-colors ${
                isAligned
                  ? "border-[#14532D] dark:border-[#34D399] bg-[#ECFDF5]/60 dark:bg-[#112A1F]"
                  : "border-[#C9A96E] dark:border-[#8F723B] bg-[#FAF7F0] dark:bg-[#121613]"
              }`}
            >
              {/* Cardinal ticks */}
              <span className="absolute top-3 left-1/2 -translate-x-1/2 text-xs font-bold text-[#8C6A2E] dark:text-[#E6C78B]">
                U
              </span>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs font-semibold text-[#A8A29E]">
                S
              </span>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#A8A29E]">
                T
              </span>
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#A8A29E]">
                B
              </span>

              {/* Rotating Needle */}
              <div
                className="w-full h-full absolute inset-0 flex items-start justify-center transition-transform duration-150 ease-out"
                style={{ transform: `rotate(${dialRotation}deg)` }}
                aria-hidden="true"
              >
                <div className="mt-9 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-md bg-[#1C1917] dark:bg-[#E6C78B] border-2 border-[#E6C78B] dark:border-[#14532D] shadow-md flex items-center justify-center">
                    <span className="block w-3 h-0.5 bg-[#E6C78B] dark:bg-[#14532D]" />
                  </div>
                  <div className="w-1 h-20 bg-gradient-to-b from-[#14532D] to-transparent dark:from-[#34D399]" />
                </div>
              </div>

              {/* Center readout */}
              <div className="relative z-10 text-center space-y-1 bg-[#FCF9F2]/90 dark:bg-[#181C19]/90 px-4 py-2.5 rounded-2xl border border-[#E5DEC9] dark:border-[#2C332D]">
                <p className="font-display text-3xl font-bold text-[#14532D] dark:text-[#6EE7B7] tabular-nums">
                  {qiblaBearing}°
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C] dark:text-[#A8A29E]">
                  {getCardinalLabel(qiblaBearing)} · {isAligned ? "Lurus Kiblat" : "Arah Ka'bah"}
                </p>
              </div>
            </div>

            <p className="text-xs text-center text-[#78716C] dark:text-[#A8A29E] max-w-md leading-relaxed">
              {sensorStatus === "active" && heading !== null
                ? `Sensor aktif (hadap perangkat ${Math.round(heading)}°). Putar perangkat sampai simbol Ka'bah berada tepat di posisi atas (U).`
                : sensorStatus === "denied"
                ? "Izin sensor kompas ditolak. Gunakan angka derajat di atas dengan kompas manual (diukur searah jarum jam dari Utara sejati)."
                : sensorStatus === "unsupported"
                ? "Perangkat ini tidak memiliki sensor kompas. Hadapkan diri ke sudut yang tertera searah jarum jam dari arah Utara."
                : "Di ponsel, tekan \"Aktifkan Sensor\" untuk arah kompas langsung. Di desktop, sudut dihitung akurat dari Utara sejati."}
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: STANDALONE DIGITAL TASBIH */}
      {activeTab === "tasbih" && (
        <div className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 md:p-10 space-y-8">
          {/* Phrase selector */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 justify-center">
              {TASBIH_PHRASES.map((p, idx) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => persistTasbih({ ...tasbih, phraseIndex: idx })}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    tasbih.phraseIndex === idx
                      ? "bg-[#14532D] text-[#FAF7F0]"
                      : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => persistTasbih({ ...tasbih, phraseIndex: -1 })}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  tasbih.phraseIndex === -1
                    ? "bg-[#14532D] text-[#FAF7F0]"
                    : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4]"
                }`}
              >
                Kustom
              </button>
            </div>
            {tasbih.phraseIndex === -1 && (
              <div className="max-w-xs mx-auto">
                <input
                  type="text"
                  value={tasbih.customPhrase}
                  onChange={(e) =>
                    persistTasbih({ ...tasbih, customPhrase: e.target.value })
                  }
                  placeholder="Tulis lafal dzikir..."
                  className="w-full bg-[#FAF7F0] dark:bg-[#141815] border border-[#DFD5C0] dark:border-[#39413A] rounded-xl px-3.5 py-2 text-sm text-center text-[#1C1917] dark:text-[#EFE9DA] outline-none focus:border-[#14532D]"
                />
              </div>
            )}
          </div>

          {/* Active Phrase & Big Tap Button */}
          <div className="flex flex-col items-center gap-6">
            <div className="text-center space-y-1">
              {activePhrase.arabic && (
                <p className="mushaf-font text-3xl sm:text-4xl text-[#1C1917] dark:text-[#EFE9DA]">
                  {activePhrase.arabic}
                </p>
              )}
              <p className="text-sm font-medium text-[#8C6A2E] dark:text-[#E6C78B]">
                {activePhrase.label}
              </p>
            </div>

            <button
              type="button"
              onClick={handleTapTasbih}
              className="w-52 h-52 sm:w-56 sm:h-56 rounded-full bg-gradient-to-b from-[#14532D] to-[#0F3D21] dark:from-[#166534] dark:to-[#0C2F1A] text-[#FAF7F0] border-4 border-[#C9A96E] shadow-xl flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer select-none"
              aria-label="Tambah hitungan tasbih"
            >
              <span className="font-display text-6xl font-bold tabular-nums leading-none">
                {tasbih.count}
              </span>
              <span className="text-xs font-medium text-[#E6C78B] tabular-nums">
                {tasbih.target > 0 ? `dari ${tasbih.target}` : "Mode bebas"}
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
              <span className="font-semibold text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                Putaran selesai: <strong className="text-[#1C1917] dark:text-[#EFE9DA]">{tasbih.rounds}</strong>
              </span>
              <span className="text-[#D6CFC0] dark:text-[#39413A]">|</span>
              <div className="flex items-center gap-1.5">
                {[33, 99, 100, 0].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => persistTasbih({ ...tasbih, target: t })}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer tabular-nums ${
                      tasbih.target === t
                        ? "bg-[#B08840] text-white"
                        : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4]"
                    }`}
                  >
                    {t === 0 ? "∞" : t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => persistTasbih({ ...tasbih, vibrate: !tasbih.vibrate })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  tasbih.vibrate
                    ? "bg-[#14532D]/15 dark:bg-[#14532D]/35 text-[#14532D] dark:text-[#6EE7B7]"
                    : "bg-[#F3EDE0] dark:bg-[#232924] text-[#78716C]"
                }`}
              >
                <Vibrate size={14} />
                <span>Getar: {tasbih.vibrate ? "Aktif" : "Mati"}</span>
              </button>
              <button
                type="button"
                onClick={handleResetTasbih}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#232924] text-xs font-semibold text-[#57534E] dark:text-[#D6D0C4] hover:text-[#7F1D1D] cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
