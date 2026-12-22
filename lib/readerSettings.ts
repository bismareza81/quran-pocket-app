export type MushafTheme = "light" | "sepia" | "dark" | "oled";

export interface ReaderSettings {
  theme: MushafTheme;
  arabicSize: number; // px, 22 - 50
  translationSize: number; // px, 12 - 22
  showLatin: boolean;
  showTajwid: boolean;
  showTranslationInList: boolean;
}

export const READER_SETTINGS_KEY = "quran_reader_settings_v1";

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: "light",
  arabicSize: 32,
  translationSize: 15,
  showLatin: true,
  showTajwid: true,
  showTranslationInList: true,
};

export function loadReaderSettings(): ReaderSettings {
  if (typeof window === "undefined") return DEFAULT_READER_SETTINGS;
  try {
    const raw = localStorage.getItem(READER_SETTINGS_KEY);
    if (!raw) return DEFAULT_READER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ReaderSettings>;
    const validTheme: MushafTheme =
      parsed.theme === "light" ||
      parsed.theme === "sepia" ||
      parsed.theme === "dark" ||
      parsed.theme === "oled"
        ? parsed.theme
        : "light";
    return {
      theme: validTheme,
      arabicSize:
        typeof parsed.arabicSize === "number"
          ? Math.min(50, Math.max(22, parsed.arabicSize))
          : DEFAULT_READER_SETTINGS.arabicSize,
      translationSize:
        typeof parsed.translationSize === "number"
          ? Math.min(22, Math.max(12, parsed.translationSize))
          : DEFAULT_READER_SETTINGS.translationSize,
      showLatin:
        typeof parsed.showLatin === "boolean"
          ? parsed.showLatin
          : DEFAULT_READER_SETTINGS.showLatin,
      showTajwid:
        typeof parsed.showTajwid === "boolean"
          ? parsed.showTajwid
          : DEFAULT_READER_SETTINGS.showTajwid,
      showTranslationInList:
        typeof parsed.showTranslationInList === "boolean"
          ? parsed.showTranslationInList
          : DEFAULT_READER_SETTINGS.showTranslationInList,
    };
  } catch {
    return DEFAULT_READER_SETTINGS;
  }
}

export function saveReaderSettings(settings: ReaderSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(READER_SETTINGS_KEY, JSON.stringify(settings));
  } catch {}
}
