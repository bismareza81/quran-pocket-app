export const BACKUP_KEYS = [
  "quran_tilawah_progress_v1",
  "quran_bookmarks_list_v1",
  "quran_audio_timestamps_v1",
  "quran_bookmark_v1",
  "quran_doa_bookmarks_v1",
  "quran_prayer_location_v1",
  "quran_reader_settings_v1",
  "quran_tasbih_v1",
  "quran_dzikir_progress_v1",
  "quran_lang_v1",
  "quran_app_dark_v1",
  "quran_mushaf_dark_v1",
] as const;

export interface BackupPayload {
  app: "nurul-quran-digital";
  version: 1;
  exportedAt: string;
  data: Record<string, string>;
}

export function buildBackupPayload(): BackupPayload {
  const data: Record<string, string> = {};
  if (typeof window !== "undefined") {
    for (const key of BACKUP_KEYS) {
      const value = localStorage.getItem(key);
      if (value !== null) {
        data[key] = value;
      }
    }
  }
  return {
    app: "nurul-quran-digital",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function downloadBackupFile(): number {
  const payload = buildBackupPayload();
  const count = Object.keys(payload.data).length;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `nurul-quran-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return count;
}

export function restoreBackupJson(
  rawText: string
): { ok: true; restoredCount: number } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText) as Partial<BackupPayload>;
    if (
      !parsed ||
      parsed.app !== "nurul-quran-digital" ||
      typeof parsed.data !== "object" ||
      parsed.data === null
    ) {
      return {
        ok: false,
        error: "Format file cadangan tidak valid. Pilih file JSON dari Nurul Qur'an.",
      };
    }

    const allowedKeys = new Set<string>(BACKUP_KEYS);
    let restoredCount = 0;

    for (const [key, value] of Object.entries(parsed.data)) {
      if (!allowedKeys.has(key) || typeof value !== "string") continue;
      // Validasi JSON untuk key terstruktur agar tidak merusak state lokal
      if (key.endsWith("_v1") && key !== "quran_lang_v1" && key !== "quran_app_dark_v1" && key !== "quran_mushaf_dark_v1") {
        JSON.parse(value);
      }
      localStorage.setItem(key, value);
      restoredCount += 1;
    }

    if (restoredCount === 0) {
      return {
        ok: false,
        error: "File cadangan tidak berisi data yang dapat dipulihkan.",
      };
    }

    return { ok: true, restoredCount };
  } catch {
    return {
      ok: false,
      error: "File JSON rusak atau tidak dapat dibaca.",
    };
  }
}
