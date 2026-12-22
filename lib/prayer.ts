import { HijriDateInfo, SavedLocation } from "./types";

const LOCATION_STORAGE_KEY = "quran_prayer_location_v1";

const HIJRI_MONTHS_ID: Record<number, string> = {
  1: "Muharram",
  2: "Safar",
  3: "Rabi'ul Awal",
  4: "Rabi'ul Akhir",
  5: "Jumadil Awal",
  6: "Jumadil Akhir",
  7: "Rajab",
  8: "Sya'ban",
  9: "Ramadhan",
  10: "Syawal",
  11: "Dzulqa'dah",
  12: "Dzulhijjah",
};

export function loadSavedLocation(): SavedLocation {
  if (typeof window === "undefined") {
    return { mode: "city", name: "Jakarta" };
  }
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return { mode: "city", name: "Jakarta" };
    const parsed = JSON.parse(raw) as SavedLocation;
    if (
      parsed.mode === "coords" &&
      typeof parsed.latitude === "number" &&
      typeof parsed.longitude === "number"
    ) {
      return parsed;
    }
    if (parsed.mode === "city" && typeof parsed.name === "string" && parsed.name.trim()) {
      return parsed;
    }
  } catch {}
  return { mode: "city", name: "Jakarta" };
}

export function persistLocation(loc: SavedLocation): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
  } catch {}
}

export function formatHijriDate(raw?: {
  day?: string;
  year?: string;
  month?: { number?: number; en?: string };
}): HijriDateInfo | null {
  if (!raw?.day || !raw?.year || !raw?.month) return null;
  const monthNum = raw.month.number ?? 0;
  const monthName = HIJRI_MONTHS_ID[monthNum] || raw.month.en || "";
  return {
    day: raw.day,
    month: monthName,
    year: raw.year,
    formatted: `${raw.day} ${monthName} ${raw.year} H`,
  };
}

export interface NextPrayerInfo {
  label: string;
  key: string;
  time: string;
  countdown: string;
  secondsRemaining: number;
}

const ORDERED_PRAYERS: { key: string; label: string }[] = [
  { key: "Imsak", label: "Imsak" },
  { key: "Fajr", label: "Subuh" },
  { key: "Dhuhr", label: "Dzuhur" },
  { key: "Asr", label: "Ashar" },
  { key: "Maghrib", label: "Maghrib" },
  { key: "Isha", label: "Isya" },
];

function parseTimeToMinutes(raw?: string): number | null {
  if (!raw) return null;
  const clean = raw.split(" ")[0];
  const [h, m] = clean.split(":").map((n) => parseInt(n, 10));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

export function getNextPrayer(
  timings: Record<string, string> | null,
  now: Date | null
): NextPrayerInfo | null {
  if (!timings || !now) return null;
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (const p of ORDERED_PRAYERS) {
    if (p.key === "Imsak") continue; // Hitung shalat wajib berikutnya
    const mins = parseTimeToMinutes(timings[p.key]);
    if (mins === null) continue;
    const pSec = mins * 60;
    if (pSec > nowSec) {
      const diff = pSec - nowSec;
      return {
        label: p.label,
        key: p.key,
        time: timings[p.key].split(" ")[0],
        countdown: formatCountdown(diff),
        secondsRemaining: diff,
      };
    }
  }

  // Setelah Isya → Subuh keesokan hari
  const fajrMins = parseTimeToMinutes(timings.Fajr);
  if (fajrMins !== null) {
    const diff = 24 * 3600 - nowSec + fajrMins * 60;
    return {
      label: "Subuh",
      key: "Fajr",
      time: timings.Fajr.split(" ")[0],
      countdown: formatCountdown(diff),
      secondsRemaining: diff,
    };
  }

  return null;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const s = Math.floor(seconds);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${mins}:${pad(secs)}`;
}
