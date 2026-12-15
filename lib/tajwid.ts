export type TajwidRuleId =
  | 'ghunnah'
  | 'idgham-bighunnah'
  | 'idgham-bilaghunnah'
  | 'iqlab'
  | 'ikhfa'
  | 'idzhar'
  | 'ikhfa-syafawi'
  | 'idgham-mimi'
  | 'idzhar-syafawi'
  | 'qalqalah'
  | 'mad-far';

export type TajwidCategory =
  | 'Nun Sukun & Tanwin'
  | 'Mim Sukun'
  | 'Ghunnah'
  | 'Qalqalah'
  | 'Hukum Mad';

export interface TajwidRuleInfo {
  id: TajwidRuleId;
  name: string;
  category: TajwidCategory;
  shortLabel: string;
  colorHex: string;
  darkColorHex: string;
  bgTint: string;
  darkBgTint: string;
  borderHex: string;
  letters: string;
  duration: string;
  description: string;
  howToRead: string;
  exampleArab: string;
  exampleLatin: string;
  exampleSource: string;
}

export const TAJWID_RULES: Record<TajwidRuleId, TajwidRuleInfo> = {
  'ghunnah': {
    id: 'ghunnah',
    name: 'Ghunnah Musyaddadah',
    category: 'Ghunnah',
    shortLabel: 'Ghunnah',
    colorHex: '#B45309',
    darkColorHex: '#FBBF24',
    bgTint: 'rgba(217, 119, 6, 0.12)',
    darkBgTint: 'rgba(251, 191, 36, 0.16)',
    borderHex: '#D97706',
    letters: 'نّ · مّ',
    duration: '2 harakat',
    description: 'Terjadi apabila huruf Nun (نّ) atau Mim (مّ) bertasydid.',
    howToRead: 'Dibaca berdengung jelas melalui pangkal hidung (khaisyum) dan ditahan selama 2 harakat.',
    exampleArab: 'إِنَّ النَّاسَ · وَمِمَّا',
    exampleLatin: 'Innan-naasa · Wa mimmaa',
    exampleSource: 'QS. An-Nas: 1 & QS. Al-Baqarah: 3',
  },
  'idgham-bighunnah': {
    id: 'idgham-bighunnah',
    name: 'Idgham Bighunnah',
    category: 'Nun Sukun & Tanwin',
    shortLabel: 'Idgham Bighunnah',
    colorHex: '#047857',
    darkColorHex: '#34D399',
    bgTint: 'rgba(5, 150, 105, 0.12)',
    darkBgTint: 'rgba(52, 211, 153, 0.16)',
    borderHex: '#10B981',
    letters: 'ي · ن · م · و',
    duration: '2 harakat',
    description: 'Nun sukun (نْ) atau tanwin (ـً ـٍ ـٌ) bertemu salah satu huruf ي ن م و di lain kata.',
    howToRead: 'Bunyi nun/tanwin dileburkan ke huruf berikutnya disertai dengung yang ditahan 2 harakat.',
    exampleArab: 'لَهَبٍ وَّتَبَّ · حَبْلٌ مِّنْ مَّسَدٍ',
    exampleLatin: 'Lahabiw-watabb · Hablum mim-masad',
    exampleSource: 'QS. Al-Masad: 1 & 5',
  },
  'idgham-bilaghunnah': {
    id: 'idgham-bilaghunnah',
    name: 'Idgham Bilaghunnah',
    category: 'Nun Sukun & Tanwin',
    shortLabel: 'Idgham Bilaghunnah',
    colorHex: '#4338CA',
    darkColorHex: '#A5B4FC',
    bgTint: 'rgba(79, 70, 229, 0.11)',
    darkBgTint: 'rgba(165, 180, 252, 0.16)',
    borderHex: '#6366F1',
    letters: 'ل · ر',
    duration: 'Tanpa dengung',
    description: 'Nun sukun (نْ) atau tanwin (ـً ـٍ ـٌ) bertemu huruf Lam (ل) atau Ra (ر).',
    howToRead: 'Bunyi nun/tanwin dimasukkan sepenuhnya ke huruf ل atau ر secara jelas tanpa dengung.',
    exampleArab: 'هُدًى لِّلْمُتَّقِيْنَ · مِّنْ رَّبِّهِمْ',
    exampleLatin: 'Hudal-lilmuttaqiin · Mir-rabbihim',
    exampleSource: 'QS. Al-Baqarah: 2 & 5',
  },
  'iqlab': {
    id: 'iqlab',
    name: 'Iqlab',
    category: 'Nun Sukun & Tanwin',
    shortLabel: 'Iqlab',
    colorHex: '#0E7490',
    darkColorHex: '#22D3EE',
    bgTint: 'rgba(8, 145, 178, 0.12)',
    darkBgTint: 'rgba(34, 211, 238, 0.16)',
    borderHex: '#06B6D4',
    letters: 'ب',
    duration: '2 harakat',
    description: 'Nun sukun (نْ) atau tanwin (ـً ـٍ ـٌ) bertemu huruf Ba (ب), sering ditandai mim kecil (ۢ).',
    howToRead: 'Bunyi nun/tanwin diubah menjadi bunyi mim ringan dengan bibir merapat lembut dan berdengung 2 harakat.',
    exampleArab: 'لَيُنْۢبَذَنَّ · سَمِيْعٌ بَصِيْرٌ',
    exampleLatin: 'Layumbadzanna · Samii‘um-bashiir',
    exampleSource: 'QS. Al-Humazah: 4',
  },
  'ikhfa': {
    id: 'ikhfa',
    name: 'Ikhfa Haqiqi',
    category: 'Nun Sukun & Tanwin',
    shortLabel: 'Ikhfa Haqiqi',
    colorHex: '#BE123C',
    darkColorHex: '#FB7185',
    bgTint: 'rgba(225, 29, 72, 0.11)',
    darkBgTint: 'rgba(251, 113, 133, 0.16)',
    borderHex: '#F43F5E',
    letters: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك',
    duration: '2 harakat',
    description: 'Nun sukun (نْ) atau tanwin (ـً ـٍ ـٌ) bertemu salah satu dari 15 huruf ikhfa.',
    howToRead: 'Dibaca samar antara bunyi jelas (idzhar) dan lebur (idgham), bersiap menuju makhraj huruf berikutnya dengan dengung 2 harakat.',
    exampleArab: 'مِنْ شَرِّ · يُنْفِقُوْنَ · مِنْ قَبْلِكَ',
    exampleLatin: 'Min-syarri · Yunfiquun · Ming-qablika',
    exampleSource: 'QS. An-Nas: 4 & Al-Baqarah: 3-4',
  },
  'idzhar': {
    id: 'idzhar',
    name: 'Idzhar Halqi',
    category: 'Nun Sukun & Tanwin',
    shortLabel: 'Idzhar Halqi',
    colorHex: '#1D4ED8',
    darkColorHex: '#60A5FA',
    bgTint: 'rgba(37, 99, 235, 0.10)',
    darkBgTint: 'rgba(96, 165, 250, 0.16)',
    borderHex: '#3B82F6',
    letters: 'ء · ه · ع · ح · غ · خ',
    duration: '1 harakat (Jelas)',
    description: 'Nun sukun (نْ) atau tanwin (ـً ـٍ ـٌ) bertemu salah satu dari 6 huruf tenggorokan.',
    howToRead: 'Bunyi nun/tanwin dibaca terang dan jelas tanpa dengung dan tanpa jeda.',
    exampleArab: 'عَنْهُ · مَنْ خَشِيَ · سَمِيْعٌ عَلِيْمٌ',
    exampleLatin: '‘Anhu · Man khasyiya · Samii‘un ‘aliim',
    exampleSource: 'QS. Al-Masad: 2',
  },
  'ikhfa-syafawi': {
    id: 'ikhfa-syafawi',
    name: 'Ikhfa Syafawi',
    category: 'Mim Sukun',
    shortLabel: 'Ikhfa Syafawi',
    colorHex: '#9D174D',
    darkColorHex: '#F472B6',
    bgTint: 'rgba(190, 24, 93, 0.11)',
    darkBgTint: 'rgba(244, 114, 182, 0.16)',
    borderHex: '#EC4899',
    letters: 'ب (setelah مْ)',
    duration: '2 harakat',
    description: 'Mim sukun (مْ) bertemu dengan huruf Ba (ب).',
    howToRead: 'Mim disamarkan dengan merapatkan kedua bibir secara ringan disertai dengung selama 2 harakat.',
    exampleArab: 'تَرْمِيْهِمْ بِحِجَارَةٍ · هُمْ بِالْاٰخِرَةِ',
    exampleLatin: 'Tarmiihim-bihijaarah',
    exampleSource: 'QS. Al-Fil: 4',
  },
  'idgham-mimi': {
    id: 'idgham-mimi',
    name: 'Idgham Mimi (Mislain)',
    category: 'Mim Sukun',
    shortLabel: 'Idgham Mimi',
    colorHex: '#15803D',
    darkColorHex: '#4ADE80',
    bgTint: 'rgba(22, 163, 74, 0.12)',
    darkBgTint: 'rgba(74, 222, 128, 0.16)',
    borderHex: '#22C55E',
    letters: 'م (setelah مْ)',
    duration: '2 harakat',
    description: 'Mim sukun (مْ) bertemu dengan huruf Mim berharakat (م).',
    howToRead: 'Kedua huruf mim dilebur menjadi satu huruf mim bertasydid disertai dengung 2 harakat.',
    exampleArab: 'عَلَيْهِمْ مُّؤْصَدَةٌ · لَهُمْ مَّغْفِرَةٌ',
    exampleLatin: '‘Alaihim-mu’shadah',
    exampleSource: 'QS. Al-Humazah: 8',
  },
  'idzhar-syafawi': {
    id: 'idzhar-syafawi',
    name: 'Idzhar Syafawi',
    category: 'Mim Sukun',
    shortLabel: 'Idzhar Syafawi',
    colorHex: '#0369A1',
    darkColorHex: '#38BDF8',
    bgTint: 'rgba(2, 132, 199, 0.10)',
    darkBgTint: 'rgba(56, 189, 248, 0.16)',
    borderHex: '#0EA5E9',
    letters: 'Semua huruf hijaiyah kecuali م dan ب',
    duration: '1 harakat (Jelas)',
    description: 'Mim sukun (مْ) bertemu huruf selain Mim (م) dan Ba (ب).',
    howToRead: 'Mim sukun dibaca jelas dengan bibir tertutup rapat tanpa dengung, terutama saat bertemu و dan ف.',
    exampleArab: 'هُمْ يُوْقِنُوْنَ · اَنْعَمْتَ عَلَيْهِمْ',
    exampleLatin: 'Hum yuuqinuun · An‘amta ‘alaihim',
    exampleSource: 'QS. Al-Baqarah: 4 & Al-Fatihah: 7',
  },
  'qalqalah': {
    id: 'qalqalah',
    name: 'Qalqalah (Sughra & Kubra)',
    category: 'Qalqalah',
    shortLabel: 'Qalqalah',
    colorHex: '#0F766E',
    darkColorHex: '#2DD4BF',
    bgTint: 'rgba(13, 148, 136, 0.12)',
    darkBgTint: 'rgba(45, 212, 191, 0.16)',
    borderHex: '#14B8A6',
    letters: 'ق · ط · ب · ج · د',
    duration: 'Pantulan singkat / mantap',
    description: 'Huruf ق ط ب ج د berharakat sukun asli (Sughra) atau mati karena waqaf di akhir ayat (Kubra).',
    howToRead: 'Suara dipantulkan dengan jelas saat melepaskan makhraj: pantulan ringan di tengah kata, pantulan lebih mantap saat waqaf.',
    exampleArab: 'حَبْلٌ · قَبْلِكَ · وَّتَبَّۗ',
    exampleLatin: 'Hablun · Qablika · Watabb',
    exampleSource: 'QS. Al-Masad: 1 & 5',
  },
  'mad-far': {
    id: 'mad-far',
    name: "Mad Far'i (Wajib / Jaiz / Lazim)",
    category: 'Hukum Mad',
    shortLabel: 'Mad Panjang',
    colorHex: '#7C2D12',
    darkColorHex: '#FB923C',
    bgTint: 'rgba(154, 52, 18, 0.12)',
    darkBgTint: 'rgba(251, 146, 60, 0.16)',
    borderHex: '#C2410C',
    letters: 'آ · وٓ · يٓ · ٰۤ',
    duration: '4–6 harakat',
    description: 'Bacaan panjang bertanda bendera mad (ٓ / ۤ) seperti Mad Wajib Muttashil, Mad Jaiz Munfashil, dan Mad Lazim.',
    howToRead: 'Dipanjangkan 4–5 harakat untuk Mad Wajib/Jaiz, dan 6 harakat penuh untuk Mad Lazim.',
    exampleArab: 'يَدَآ اَبِيْ · اُولٰۤىِٕكَ · الۤمّۤ',
    exampleLatin: 'Yadaaa abii · Ulaaa’ika · Alif-Laaam-Miiim',
    exampleSource: 'QS. Al-Masad: 1 & Al-Baqarah: 1, 5',
  },
};

export const TAJWID_RULE_LIST: TajwidRuleInfo[] = Object.values(TAJWID_RULES);

export type TajwidSegment = {
  text: string;
  rule: TajwidRuleId | null;
};

type Cluster = {
  raw: string;
  base: string;
  marks: string;
  isSpace: boolean;
  isWaqfOrSign: boolean;
};

const COMBINING_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/;
const WAQF_MARKS_RE = /[\u06D6-\u06DC\u06DF-\u06E1\u06E9-\u06EC\u08D3-\u08FF]/;
const TANWIN_RE = /[\u064B\u064C\u064D]/;
const SUKUN = '\u0652';
const SYADDAH = '\u0651';
const MADDAH_MARKS = /[\u0653\u06E4]/;
const SMALL_MIM_IQLAB = '\u06E2';

const HALQI_LETTERS = new Set(['ء', 'أ', 'إ', 'آ', 'ؤ', 'ئ', 'ه', 'ع', 'ح', 'غ', 'خ']);
const IDGHAM_BIGHUNNAH_LETTERS = new Set(['ي', 'ن', 'م', 'و']);
const IDGHAM_BILAGHUNNAH_LETTERS = new Set(['ل', 'ر']);
const IKHFA_LETTERS = new Set([
  'ت', 'ث', 'ج', 'د', 'ذ', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ف', 'ق', 'ك',
]);
const QALQALAH_LETTERS = new Set(['ق', 'ط', 'ب', 'ج', 'د']);
const ARABIC_BASE_RE = /[\u0621-\u064A\u0671]/;

// Letters that do NOT connect to the following letter on the left
const NON_LEFT_JOINING = new Set([
  'ا', 'أ', 'إ', 'آ', 'ٱ', 'ؤ', 'د', 'ذ', 'ر', 'ز', 'و', 'ة', 'ى', 'ء',
]);

function segmentClusters(text: string): Cluster[] {
  const clusters: Cluster[] = [];
  for (const ch of text) {
    if (COMBINING_RE.test(ch) && clusters.length > 0 && !clusters[clusters.length - 1].isSpace) {
      const last = clusters[clusters.length - 1];
      last.raw += ch;
      last.marks += ch;
    } else {
      const isSpace = /\s/.test(ch);
      const isWaqfOrSign = WAQF_MARKS_RE.test(ch);
      clusters.push({
        raw: ch,
        base: isSpace || isWaqfOrSign ? '' : ch,
        marks: '',
        isSpace,
        isWaqfOrSign,
      });
    }
  }
  return clusters;
}

function isSilentTanwinCarrier(c: Cluster): boolean {
  return (c.base === 'ا' || c.base === 'ى') && c.marks === '';
}

function findNextConsonantIndex(clusters: Cluster[], startIdx: number): { idx: number; crossedSpace: boolean } | null {
  let crossedSpace = false;
  for (let i = startIdx; i < clusters.length; i++) {
    const c = clusters[i];
    if (c.isSpace) {
      crossedSpace = true;
      continue;
    }
    if (c.isWaqfOrSign) continue;
    if (ARABIC_BASE_RE.test(c.base)) {
      return { idx: i, crossedSpace };
    }
  }
  return null;
}

function isEndOfWordOrPause(clusters: Cluster[], idx: number): boolean {
  for (let i = idx + 1; i < clusters.length; i++) {
    const c = clusters[i];
    if (c.isWaqfOrSign) return true;
    if (c.isSpace) {
      // Only treat space+end or space+waqf as waqaf pause
      const rest = clusters.slice(i + 1).every((x) => x.isSpace || x.isWaqfOrSign);
      return rest;
    }
    if (ARABIC_BASE_RE.test(c.base)) return false;
  }
  return true;
}

export function parseTajwidSegments(text: string): TajwidSegment[] {
  if (!text) return [];
  const clusters = segmentClusters(text);
  const rules: (TajwidRuleId | null)[] = new Array(clusters.length).fill(null);

  for (let i = 0; i < clusters.length; i++) {
    const c = clusters[i];
    if (c.isSpace || c.isWaqfOrSign || !c.base) continue;

    // 1. Maddah marks (Mad Wajib / Jaiz / Lazim)
    if (MADDAH_MARKS.test(c.marks)) {
      rules[i] = 'mad-far';
      continue;
    }

    // 2. Nun Sukun or Tanwin
    const isNunSukun = c.base === 'ن' && (c.marks.includes(SUKUN) || c.marks.includes(SMALL_MIM_IQLAB));
    const hasTanwin = TANWIN_RE.test(c.marks);

    if (isNunSukun || hasTanwin) {
      let searchFrom = i + 1;
      if (hasTanwin && searchFrom < clusters.length && isSilentTanwinCarrier(clusters[searchFrom])) {
        searchFrom++;
      }
      const next = findNextConsonantIndex(clusters, searchFrom);
      if (next) {
        const nextChar = clusters[next.idx].base;
        if (c.marks.includes(SMALL_MIM_IQLAB) || nextChar === 'ب') {
          rules[i] = 'iqlab';
          if (hasTanwin && searchFrom > i + 1) rules[i + 1] = 'iqlab';
          continue;
        }
        if (HALQI_LETTERS.has(nextChar)) {
          rules[i] = 'idzhar';
          continue;
        }
        if (IDGHAM_BIGHUNNAH_LETTERS.has(nextChar)) {
          if (isNunSukun && !next.crossedSpace && (nextChar === 'ي' || nextChar === 'و')) {
            // Idzhar Wajib (e.g. الدنيا، بنيان، قنوان، صنوان)
            rules[i] = 'idzhar';
          } else {
            rules[i] = 'idgham-bighunnah';
            if (hasTanwin && searchFrom > i + 1) rules[i + 1] = 'idgham-bighunnah';
            rules[next.idx] = 'idgham-bighunnah';
          }
          continue;
        }
        if (IDGHAM_BILAGHUNNAH_LETTERS.has(nextChar)) {
          rules[i] = 'idgham-bilaghunnah';
          if (hasTanwin && searchFrom > i + 1) rules[i + 1] = 'idgham-bilaghunnah';
          rules[next.idx] = 'idgham-bilaghunnah';
          continue;
        }
        if (IKHFA_LETTERS.has(nextChar)) {
          rules[i] = 'ikhfa';
          if (hasTanwin && searchFrom > i + 1) rules[i + 1] = 'ikhfa';
          continue;
        }
      }
    }

    // 3. Mim Sukun
    const isMimSukun = c.base === 'م' && c.marks.includes(SUKUN);
    if (isMimSukun) {
      const next = findNextConsonantIndex(clusters, i + 1);
      if (next) {
        const nextChar = clusters[next.idx].base;
        if (nextChar === 'ب') {
          rules[i] = 'ikhfa-syafawi';
          continue;
        }
        if (nextChar === 'م') {
          rules[i] = 'idgham-mimi';
          rules[next.idx] = 'idgham-mimi';
          continue;
        }
        if (ARABIC_BASE_RE.test(nextChar)) {
          rules[i] = 'idzhar-syafawi';
          continue;
        }
      }
    }

    // 4. Ghunnah Musyaddadah (نّ or مّ not already tagged by Idgham)
    if ((c.base === 'ن' || c.base === 'م') && c.marks.includes(SYADDAH) && rules[i] === null) {
      rules[i] = 'ghunnah';
      continue;
    }

    // 5. Qalqalah (Sughra on sukun, Kubra on final stop/waqaf)
    if (QALQALAH_LETTERS.has(c.base)) {
      if (c.marks.includes(SUKUN)) {
        rules[i] = 'qalqalah';
        continue;
      }
      if (isEndOfWordOrPause(clusters, i)) {
        rules[i] = 'qalqalah';
        continue;
      }
    }
  }

  // Merge contiguous clusters with the same rule and preserve cursive joining across span boundaries
  const merged: { text: string; rule: TajwidRuleId | null; firstBase: string; lastBase: string; startsWord: boolean; endsWord: boolean }[] = [];

  for (let i = 0; i < clusters.length; i++) {
    const c = clusters[i];
    const r = rules[i];
    const prev = merged[merged.length - 1];
    if (prev && prev.rule === r) {
      prev.text += c.raw;
      if (c.base) prev.lastBase = c.base;
      prev.endsWord = c.isSpace || c.isWaqfOrSign;
    } else {
      merged.push({
        text: c.raw,
        rule: r,
        firstBase: c.base,
        lastBase: c.base,
        startsWord: c.isSpace || c.isWaqfOrSign,
        endsWord: c.isSpace || c.isWaqfOrSign,
      });
    }
  }

  // Add ZWJ (\u200D) across inline span boundaries inside the same Arabic word
  // so cursive shaping never breaks in Safari/Chrome/Firefox when styling spans.
  const segments: TajwidSegment[] = [];
  for (let i = 0; i < merged.length; i++) {
    const cur = merged[i];
    let textOut = cur.text;

    if (i > 0) {
      const prev = merged[i - 1];
      if (
        prev.lastBase &&
        cur.firstBase &&
        ARABIC_BASE_RE.test(prev.lastBase) &&
        ARABIC_BASE_RE.test(cur.firstBase) &&
        !NON_LEFT_JOINING.has(prev.lastBase) &&
        !prev.endsWord &&
        !cur.startsWord
      ) {
        textOut = '\u200D' + textOut;
      }
    }

    if (i < merged.length - 1) {
      const next = merged[i + 1];
      if (
        cur.lastBase &&
        next.firstBase &&
        ARABIC_BASE_RE.test(cur.lastBase) &&
        ARABIC_BASE_RE.test(next.firstBase) &&
        !NON_LEFT_JOINING.has(cur.lastBase) &&
        !cur.endsWord &&
        !next.startsWord
      ) {
        textOut = textOut + '\u200D';
      }
    }

    segments.push({ text: textOut, rule: cur.rule });
  }

  return segments;
}

export function collectSurahTajwidCounts(ayatList: { teksArab: string }[]): Partial<Record<TajwidRuleId, number>> {
  const counts: Partial<Record<TajwidRuleId, number>> = {};
  for (const a of ayatList) {
    const segs = parseTajwidSegments(a.teksArab);
    for (const s of segs) {
      if (s.rule) {
        counts[s.rule] = (counts[s.rule] ?? 0) + 1;
      }
    }
  }
  return counts;
}

export function toArabicNumerals(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num
    .toString()
    .split('')
    .map((d) => digits[parseInt(d, 10)] ?? d)
    .join('');
}
