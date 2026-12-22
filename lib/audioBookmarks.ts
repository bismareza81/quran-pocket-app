import { AudioTimestampBookmark } from "./types";

const AUDIO_BOOKMARKS_KEY = "quran_audio_timestamps_v1";

export function loadAudioBookmarks(): AudioTimestampBookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(AUDIO_BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is AudioTimestampBookmark =>
        typeof b?.id === "string" &&
        typeof b?.surahNo === "number" &&
        typeof b?.timeSeconds === "number" &&
        Number.isFinite(b.timeSeconds)
    );
  } catch {
    return [];
  }
}

export function saveAudioBookmarks(list: AudioTimestampBookmark[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(AUDIO_BOOKMARKS_KEY, JSON.stringify(list.slice(0, 60)));
  } catch {}
}
