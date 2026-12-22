export type QuranLang = 'id' | 'en';

export type Surah = {
  nomor: number;
  nama: string;
  namaLatin: string;
  arti: string;
  jumlahAyat: number;
  tempatTurun?: string;
};

export type Ayat = {
  nomorAyat: number;
  teksArab: string;
  teksIndonesia?: string;
  teksEnglish?: string;
  teksLatin?: string;
  audio?: Record<string, string>;
};

export type SurahLink = {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
};

export type SurahDetail = {
  nomor: number;
  nama: string;
  namaLatin: string;
  arti: string;
  jumlahAyat: number;
  tempatTurun?: string;
  deskripsi?: string;
  audioFull?: Record<string, string>;
  ayat: Ayat[];
  suratSelanjutnya?: SurahLink | false;
  suratSebelumnya?: SurahLink | false;
  lang: QuranLang;
};

export type DoaItem = {
  id: number;
  grup: string;
  nama: string;
  ar: string;
  tr: string;
  idn: string;
  tentang: string;
  tag: string[];
};

export type QariCode = '01' | '02' | '03' | '04' | '05' | '06' | '07';

export const QARI_OPTIONS: { code: QariCode; name: string }[] = [
  { code: '01', name: 'Abdullah Al-Juhany' },
  { code: '02', name: 'Abdul Muhsin Al-Qasim' },
  { code: '03', name: 'Abdurrahman As-Sudais' },
  { code: '04', name: 'Ibrahim Al-Dossari' },
  { code: '05', name: 'Misyari Rasyid Al-Afasi' },
  { code: '06', name: 'Yasser Al-Dosari' },
  { code: '07', name: 'Muhammad Taha Al-Junaid (65 Surat)' },
];

export type AudioTimestampBookmark = {
  id: string;
  surahNo: number;
  surahName: string;
  ayatNo: number; // 0 untuk full surat
  isFullSurah: boolean;
  qariCode: QariCode;
  timeSeconds: number;
  label?: string;
  savedAt: number;
};

// Daftar 65 surat yang tersedia di rekaman Muhammad Taha Al-Junaid (Archive.org)
export const MUHAMMAD_TAHA_SURAHS = new Set<number>([
  1, 2, 18, 39, 40, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57,
  67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83,
  84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100,
  101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114,
]);

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function getMuhammadTahaFullSurahUrl(surahNo: number): string | null {
  if (!MUHAMMAD_TAHA_SURAHS.has(surahNo)) return null;
  return `https://archive.org/download/muhammad_taha_aljunaid/${pad3(surahNo)}.mp3`;
}

export type VectorResultType = 'surat' | 'ayat' | 'tafsir' | 'doa';

export type VectorAyatData = {
  id_surat: number;
  nama_surat: string;
  nama_surat_arab?: string;
  nomor_ayat: number;
  teks_arab: string;
  teks_latin?: string;
  terjemahan_id?: string;
  terjemahan_en?: string;
};

export type VectorTafsirData = {
  id_surat: number;
  nama_surat: string;
  nama_surat_arab?: string;
  nomor_ayat: number;
  isi: string;
};

export type VectorSuratData = {
  id_surat: number;
  nama: string;
  nama_arab: string;
  arti: string;
  jumlah_ayat: number;
  tempat_turun?: string;
  deskripsi?: string;
};

export type VectorDoaData = {
  id_doa: number;
  judul: string;
  grup: string;
  teks_arab: string;
  teks_latin?: string;
  terjemahan?: string;
  sumber?: string;
  catatan?: string;
};

export type VectorResultItem = {
  tipe: VectorResultType;
  skor: number;
  relevansi?: string;
  data: VectorAyatData & VectorTafsirData & VectorSuratData & VectorDoaData;
};

export type VectorSearchResponse = {
  status: string;
  cari: string;
  jumlah: number;
  hasil?: VectorResultItem[];
  pesan?: string;
};

export type TafsirItem = {
  ayat: number;
  teks: string;
};

export type AyatBookmark = {
  surahNo: number;
  surahName: string;
  ayatNo: number;
  snippet: string;
  savedAt: number;
};

export type HijriDateInfo = {
  day: string;
  month: string;
  year: string;
  formatted: string;
};

export type SavedLocation =
  | { mode: "city"; name: string }
  | { mode: "coords"; name: string; latitude: number; longitude: number };

export type AudioRepeatMode = "auto" | "loop" | "once";
