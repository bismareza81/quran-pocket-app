import { AyatBookmark } from "./types";

const BOOKMARKS_LIST_KEY = "quran_bookmarks_list_v1";

export function loadBookmarks(): AyatBookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(BOOKMARKS_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is AyatBookmark =>
        typeof b?.surahNo === "number" &&
        typeof b?.ayatNo === "number" &&
        typeof b?.surahName === "string"
    );
  } catch {
    return [];
  }
}

export function saveBookmarks(list: AyatBookmark[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BOOKMARKS_LIST_KEY, JSON.stringify(list.slice(0, 100)));
  } catch {}
}

export function toggleBookmarkEntry(
  list: AyatBookmark[],
  entry: Omit<AyatBookmark, "savedAt">
): AyatBookmark[] {
  const exists = list.some(
    (b) => b.surahNo === entry.surahNo && b.ayatNo === entry.ayatNo
  );
  const next = exists
    ? list.filter(
        (b) => !(b.surahNo === entry.surahNo && b.ayatNo === entry.ayatNo)
      )
    : [{ ...entry, savedAt: Date.now() }, ...list];
  saveBookmarks(next);
  return next;
}
