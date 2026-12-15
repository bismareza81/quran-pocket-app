export const TOTAL_QURAN_AYAHS = 6236;
export const TILAWAH_STORAGE_KEY = 'quran_tilawah_progress_v1';

export type TilawahLogEntry = {
  date: string;
  surahNo: number;
  surahName: string;
  ayatCount: number;
  timestamp: number;
};

export type TilawahProgressState = {
  dailyTargetAyahs: number;
  dailyLog: Record<string, number>;
  readAyatKeys: string[];
  recentLogs: TilawahLogEntry[];
};

export const DEFAULT_TILAWAH_STATE: TilawahProgressState = {
  dailyTargetAyahs: 20,
  dailyLog: {},
  readAyatKeys: [],
  recentLogs: [],
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadTilawahProgress(): TilawahProgressState {
  if (typeof window === 'undefined') return DEFAULT_TILAWAH_STATE;
  try {
    const raw = localStorage.getItem(TILAWAH_STORAGE_KEY);
    if (!raw) return DEFAULT_TILAWAH_STATE;
    const parsed = JSON.parse(raw);
    return {
      dailyTargetAyahs:
        typeof parsed.dailyTargetAyahs === 'number' && parsed.dailyTargetAyahs > 0
          ? parsed.dailyTargetAyahs
          : 20,
      dailyLog: parsed.dailyLog && typeof parsed.dailyLog === 'object' ? parsed.dailyLog : {},
      readAyatKeys: Array.isArray(parsed.readAyatKeys) ? parsed.readAyatKeys : [],
      recentLogs: Array.isArray(parsed.recentLogs) ? parsed.recentLogs : [],
    };
  } catch {
    return DEFAULT_TILAWAH_STATE;
  }
}

export function saveTilawahProgress(state: TilawahProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TILAWAH_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function computeStreak(dailyLog: Record<string, number>, today: Date = new Date()): number {
  let streak = 0;
  const cursor = new Date(today);
  const todayKey = getLocalDateKey(cursor);
  if ((dailyLog[todayKey] ?? 0) === 0) {
    // Allow streak to continue from yesterday if user hasn't read yet today
    cursor.setDate(cursor.getDate() - 1);
  }
  while (true) {
    const key = getLocalDateKey(cursor);
    if ((dailyLog[key] ?? 0) > 0) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getLast7DaysData(
  dailyLog: Record<string, number>,
  today: Date = new Date()
): { key: string; label: string; count: number }[] {
  const days: { key: string; label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = getLocalDateKey(d);
    const label = d.toLocaleDateString('id-ID', { weekday: 'short' });
    days.push({ key, label, count: dailyLog[key] ?? 0 });
  }
  return days;
}
