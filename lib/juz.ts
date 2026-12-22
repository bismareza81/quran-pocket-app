export interface JuzInfo {
  juz: number;
  startSurah: number;
  startAyat: number;
  startSurahName: string;
  endSurah: number;
  endAyat: number;
  endSurahName: string;
  arabicTitle: string;
}

export const JUZ_LIST: JuzInfo[] = [
  { juz: 1, startSurah: 1, startAyat: 1, startSurahName: "Al-Fatihah", endSurah: 2, endAyat: 141, endSurahName: "Al-Baqarah", arabicTitle: "الجزء ١" },
  { juz: 2, startSurah: 2, startAyat: 142, startSurahName: "Al-Baqarah", endSurah: 2, endAyat: 252, endSurahName: "Al-Baqarah", arabicTitle: "الجزء ٢" },
  { juz: 3, startSurah: 2, startAyat: 253, startSurahName: "Al-Baqarah", endSurah: 3, endAyat: 92, endSurahName: "Ali 'Imran", arabicTitle: "الجزء ٣" },
  { juz: 4, startSurah: 3, startAyat: 93, startSurahName: "Ali 'Imran", endSurah: 4, endAyat: 23, endSurahName: "An-Nisa'", arabicTitle: "الجزء ٤" },
  { juz: 5, startSurah: 4, startAyat: 24, startSurahName: "An-Nisa'", endSurah: 4, endAyat: 147, endSurahName: "An-Nisa'", arabicTitle: "الجزء ٥" },
  { juz: 6, startSurah: 4, startAyat: 148, startSurahName: "An-Nisa'", endSurah: 5, endAyat: 81, endSurahName: "Al-Ma'idah", arabicTitle: "الجزء ٦" },
  { juz: 7, startSurah: 5, startAyat: 82, startSurahName: "Al-Ma'idah", endSurah: 6, endAyat: 110, endSurahName: "Al-An'am", arabicTitle: "الجزء ٧" },
  { juz: 8, startSurah: 6, startAyat: 111, startSurahName: "Al-An'am", endSurah: 7, endAyat: 87, endSurahName: "Al-A'raf", arabicTitle: "الجزء ٨" },
  { juz: 9, startSurah: 7, startAyat: 88, startSurahName: "Al-A'raf", endSurah: 8, endAyat: 40, endSurahName: "Al-Anfal", arabicTitle: "الجزء ٩" },
  { juz: 10, startSurah: 8, startAyat: 41, startSurahName: "Al-Anfal", endSurah: 9, endAyat: 92, endSurahName: "At-Taubah", arabicTitle: "الجزء ١٠" },
  { juz: 11, startSurah: 9, startAyat: 93, startSurahName: "At-Taubah", endSurah: 11, endAyat: 5, endSurahName: "Hud", arabicTitle: "الجزء ١١" },
  { juz: 12, startSurah: 11, startAyat: 6, startSurahName: "Hud", endSurah: 12, endAyat: 52, endSurahName: "Yusuf", arabicTitle: "الجزء ١٢" },
  { juz: 13, startSurah: 12, startAyat: 53, startSurahName: "Yusuf", endSurah: 14, endAyat: 52, endSurahName: "Ibrahim", arabicTitle: "الجزء ١٣" },
  { juz: 14, startSurah: 15, startAyat: 1, startSurahName: "Al-Hijr", endSurah: 16, endAyat: 128, endSurahName: "An-Nahl", arabicTitle: "الجزء ١٤" },
  { juz: 15, startSurah: 17, startAyat: 1, startSurahName: "Al-Isra'", endSurah: 18, endAyat: 74, endSurahName: "Al-Kahf", arabicTitle: "الجزء ١٥" },
  { juz: 16, startSurah: 18, startAyat: 75, startSurahName: "Al-Kahf", endSurah: 20, endAyat: 135, endSurahName: "Taha", arabicTitle: "الجزء ١٦" },
  { juz: 17, startSurah: 21, startAyat: 1, startSurahName: "Al-Anbiya'", endSurah: 22, endAyat: 78, endSurahName: "Al-Hajj", arabicTitle: "الجزء ١٧" },
  { juz: 18, startSurah: 23, startAyat: 1, startSurahName: "Al-Mu'minun", endSurah: 25, endAyat: 20, endSurahName: "Al-Furqan", arabicTitle: "الجزء ١٨" },
  { juz: 19, startSurah: 25, startAyat: 21, startSurahName: "Al-Furqan", endSurah: 27, endAyat: 55, endSurahName: "An-Naml", arabicTitle: "الجزء ١٩" },
  { juz: 20, startSurah: 27, startAyat: 56, startSurahName: "An-Naml", endSurah: 29, endAyat: 45, endSurahName: "Al-'Ankabut", arabicTitle: "الجزء ٢٠" },
  { juz: 21, startSurah: 29, startAyat: 46, startSurahName: "Al-'Ankabut", endSurah: 33, endAyat: 30, endSurahName: "Al-Ahzab", arabicTitle: "الجزء ٢١" },
  { juz: 22, startSurah: 33, startAyat: 31, startSurahName: "Al-Ahzab", endSurah: 36, endAyat: 27, endSurahName: "Yasin", arabicTitle: "الجزء ٢٢" },
  { juz: 23, startSurah: 36, startAyat: 28, startSurahName: "Yasin", endSurah: 39, endAyat: 31, endSurahName: "Az-Zumar", arabicTitle: "الجزء ٢٣" },
  { juz: 24, startSurah: 39, startAyat: 32, startSurahName: "Az-Zumar", endSurah: 41, endAyat: 46, endSurahName: "Fussilat", arabicTitle: "الجزء ٢٤" },
  { juz: 25, startSurah: 41, startAyat: 47, startSurahName: "Fussilat", endSurah: 45, endAyat: 37, endSurahName: "Al-Jasiyah", arabicTitle: "الجزء ٢٥" },
  { juz: 26, startSurah: 46, startAyat: 1, startSurahName: "Al-Ahqaf", endSurah: 51, endAyat: 30, endSurahName: "Adz-Dzariyat", arabicTitle: "الجزء ٢٦" },
  { juz: 27, startSurah: 51, startAyat: 31, startSurahName: "Adz-Dzariyat", endSurah: 57, endAyat: 29, endSurahName: "Al-Hadid", arabicTitle: "الجزء ٢٧" },
  { juz: 28, startSurah: 58, startAyat: 1, startSurahName: "Al-Mujadilah", endSurah: 66, endAyat: 12, endSurahName: "At-Tahrim", arabicTitle: "الجزء ٢٨" },
  { juz: 29, startSurah: 67, startAyat: 1, startSurahName: "Al-Mulk", endSurah: 77, endAyat: 50, endSurahName: "Al-Mursalat", arabicTitle: "الجزء ٢٩" },
  { juz: 30, startSurah: 78, startAyat: 1, startSurahName: "An-Naba'", endSurah: 114, endAyat: 6, endSurahName: "An-Nas", arabicTitle: "الجزء ٣٠" },
];

export function findJuzForAyat(surahNo: number, ayatNo: number): JuzInfo {
  const target = surahNo * 1000 + ayatNo;
  for (let i = JUZ_LIST.length - 1; i >= 0; i--) {
    const j = JUZ_LIST[i];
    const start = j.startSurah * 1000 + j.startAyat;
    if (target >= start) {
      return j;
    }
  }
  return JUZ_LIST[0];
}
