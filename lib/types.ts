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
  { code: '07', name: 'Al-Minshawi & Anak-Anak (Muallim)' },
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

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function getChildQariAyatUrl(surahNo: number, ayatNo: number): string {
  return `https://everyayah.com/data/Minshawy_Teacher_128kbps/${pad3(surahNo)}${pad3(ayatNo)}.mp3`;
}

export function getChildQariFullSurahUrl(surahNo: number): string {
  return `https://cdn.mp3quran.net/audio/muhammad-minshawi/r3/${pad3(surahNo)}.mp3`;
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
