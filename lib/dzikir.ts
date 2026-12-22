export type DzikirPeriod = "pagi" | "petang";

export interface DzikirItem {
  id: string;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  target: number;
  virtue: string;
  period: "both" | DzikirPeriod;
}

export const DZIKIR_ITEMS: DzikirItem[] = [
  {
    id: "ayat-kursi",
    title: "Ayat Kursi",
    arabic:
      "اللّٰهُ لَآ اِلٰهَ اِلَّا هُوَ الْحَيُّ الْقَيُّوْمُ ەۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌ ۗ لَهٗ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِ ۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ اِلَّا بِاِذْنِهٖ ۗ يَعْلَمُ مَا بَيْنَ اَيْدِيْهِمْ وَمَا خَلْفَهُمْ ۚ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ اِلَّا بِمَا شَاۤءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْاَرْضَ ۚ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ",
    latin:
      "Allahu laa ilaaha illaa huwal hayyul qayyuum, laa ta'khudzuhuu sinatuw wa laa nauum, lahuu maa fis samaawaati wa maa fil ardh...",
    translation:
      "Allah, tidak ada Tuhan selain Dia, Yang Mahahidup lagi terus-menerus mengurus (makhluk-Nya). Tidak mengantuk dan tidak tidur. Milik-Nya apa yang ada di langit dan di bumi. Kursi-Nya meliputi langit dan bumi, dan Dia tidak merasa berat memelihara keduanya. Dia Mahatinggi lagi Mahaagung.",
    target: 1,
    virtue: "HR. Al-Hakim: Barang siapa membacanya di pagi/petang hari, ia dijaga hingga petang/pagi.",
    period: "both",
  },
  {
    id: "al-ikhlas",
    title: "Surat Al-Ikhlas",
    arabic:
      "قُلْ هُوَ اللّٰهُ اَحَدٌۚ اللّٰهُ الصَّمَدُۚ لَمْ يَلِدْ وَلَمْ يُوْلَدْۙ وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ",
    latin:
      "Qul huwallaahu ahad. Allaahush shamad. Lam yalid wa lam yuulad. Wa lam yakul lahuu kufuwan ahad.",
    translation:
      "Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat bergantung segala sesuatu. Dia tidak beranak dan tidak pula diperanakkan. Dan tidak ada sesuatu yang setara dengan Dia.",
    target: 3,
    virtue: "HR. Abu Dawud & Tirmidzi: Dibaca 3 kali pagi dan petang mencukupinya dari segala keburukan.",
    period: "both",
  },
  {
    id: "al-falaq",
    title: "Surat Al-Falaq",
    arabic:
      "قُلْ اَعُوْذُ بِرَبِّ الْفَلَقِۙ مِنْ شَرِّ مَا خَلَقَۙ وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَۙ وَمِنْ شَرِّ النَّفّٰثٰتِ فِى الْعُقَدِۙ وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ",
    latin:
      "Qul a'uudzu birabbil falaq. Min syarri maa khalaq. Wa min syarri ghaasiqin idzaa waqab. Wa min syarrin naffaatsaati fil 'uqad. Wa min syarri haasidin idzaa hasad.",
    translation:
      "Katakanlah: Aku berlindung kepada Tuhan yang menguasai subuh (fajar), dari kejahatan makhluk-Nya, dari kejahatan malam apabila telah gelap gulita, dari kejahatan penyihir yang meniup pada buhul-buhul, dan dari kejahatan pendengki apabila ia dengki.",
    target: 3,
    virtue: "HR. Abu Dawud & Tirmidzi: Bagian dari Mu'awwidzatain untuk perlindungan pagi dan petang.",
    period: "both",
  },
  {
    id: "an-nas",
    title: "Surat An-Nas",
    arabic:
      "قُلْ اَعُوْذُ بِرَبِّ النَّاسِۙ مَلِكِ النَّاسِۙ اِلٰهِ النَّاسِۙ مِنْ شَرِّ الْوَسْوَاسِ ەۙ الْخَنَّاسِۖ الَّذِيْ يُوَسْوِسُ فِيْ صُدُوْرِ النَّاسِۙ مِنَ الْجِنَّةِ وَالنَّاسِ",
    latin:
      "Qul a'uudzu birabbin naas. Malikin naas. Ilaahin naas. Min syarril waswaasil khannaas. Alladzii yuwaswisu fii shuduurin naas. Minal jinnati wan naas.",
    translation:
      "Katakanlah: Aku berlindung kepada Tuhan manusia, Raja manusia, Sesembahan manusia, dari kejahatan bisikan setan yang biasa bersembunyi, yang membisikkan kejahatan ke dalam dada manusia, dari golongan jin dan manusia.",
    target: 3,
    virtue: "HR. Abu Dawud & Tirmidzi: Perlindungan menyeluruh dari godaan dan keburukan.",
    period: "both",
  },
  {
    id: "ashbahna",
    title: "Dzikir Memasuki Waktu Pagi",
    arabic:
      "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Ashbahnaa wa ashbahal mulku lillaah, walhamdulillaah, laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai-in qadiir.",
    translation:
      "Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah. Segala puji bagi Allah. Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala pujian, dan Dia Mahakuasa atas segala sesuatu.",
    target: 1,
    virtue: "HR. Muslim: Pengakuan tauhid dan syukur saat mengawali hari.",
    period: "pagi",
  },
  {
    id: "amsaina",
    title: "Dzikir Memasuki Waktu Petang",
    arabic:
      "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Amsainaa wa amsal mulku lillaah, walhamdulillaah, laa ilaaha illallaahu wahdahu laa syariika lah, lahul mulku wa lahul hamdu wa huwa 'alaa kulli syai-in qadiir.",
    translation:
      "Kami telah memasuki waktu petang dan kerajaan hanya milik Allah. Segala puji bagi Allah. Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala pujian, dan Dia Mahakuasa atas segala sesuatu.",
    target: 1,
    virtue: "HR. Muslim: Pengakuan tauhid dan syukur saat memasuki petang.",
    period: "petang",
  },
  {
    id: "sayyidul-istighfar",
    title: "Sayyidul Istighfar",
    arabic:
      "اَللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
    latin:
      "Allaahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa anaa 'abduka, wa anaa 'alaa 'ahdika wa wa'dika mastatha'tu, a'uudzu bika min syarri maa shana'tu, abuu-u laka bini'matika 'alayya, wa abuu-u bidzanbii faghfir lii fa-innahu laa yaghfirudz dzunuuba illaa anta.",
    translation:
      "Ya Allah, Engkau adalah Rabbku, tiada tuhan selain Engkau. Engkau menciptakanku dan aku adalah hamba-Mu. Aku berada dalam perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan perbuatanku, aku mengakui nikmat-Mu kepadaku dan dosaku, maka ampunilah aku.",
    target: 1,
    virtue: "HR. Bukhari: Penghulu segala istighfar bagi yang membacanya dengan penuh keyakinan.",
    period: "both",
  },
  {
    id: "radhitu",
    title: "Dzikir Keridhaan",
    arabic:
      "رَضِيتُ بِاللهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    latin:
      "Radhiitu billaahi rabbaa, wa bil islaami diinaa, wa bi muhammadin shallallaahu 'alaihi wa sallama nabiyyaa.",
    translation:
      "Aku ridha Allah sebagai Rabbku, Islam sebagai agamaku, dan Muhammad shallallahu 'alaihi wa sallam sebagai nabiku.",
    target: 3,
    virtue: "HR. Ahmad & Abu Dawud: Hak Allah untuk meridhainya di hari kiamat.",
    period: "both",
  },
  {
    id: "bismillah-la-yadurru",
    title: "Doa Perlindungan dari Bahaya",
    arabic:
      "بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    latin:
      "Bismillaahilladzii laa yadhurru ma'asmihi syai-un fil ardhi wa laa fis samaa-i wa huwas samii'ul 'aliim.",
    translation:
      "Dengan nama Allah yang bila disebut, segala sesuatu di bumi maupun di langit tidak akan berbahaya. Dia-lah Yang Maha Mendengar lagi Maha Mengetahui.",
    target: 3,
    virtue: "HR. Abu Dawud & Tirmidzi: Tidak ada sesuatu pun yang membahayakannya.",
    period: "both",
  },
  {
    id: "subhanallah-wabihamdih",
    title: "Tasbih & Tahmid",
    arabic: "سُبْحَانَ اللهِ وَبِحَمْدِهِ",
    latin: "Subhaanallaahi wa bihamdih.",
    translation: "Mahasuci Allah dan segala puji bagi-Nya.",
    target: 33,
    virtue: "HR. Muslim: Kalimat ringan di lisan namun berat di timbangan amal.",
    period: "both",
  },
  {
    id: "ilmu-rizqi",
    title: "Doa Ilmu, Rezeki & Amal (Pagi)",
    arabic:
      "اَللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    latin:
      "Allaahumma innii as-aluka 'ilman naafi'an, wa rizqan thayyiban, wa 'amalan mutaqabbalan.",
    translation:
      "Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.",
    target: 1,
    virtue: "HR. Ibnu Majah: Dibaca setelah Subuh atau di pagi hari.",
    period: "pagi",
  },
  {
    id: "kalimatit-tammah",
    title: "Perlindungan Malam (Petang)",
    arabic:
      "أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    latin: "A'uudzu bikalimaatillaahit taammaati min syarri maa khalaq.",
    translation:
      "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan apa saja yang Dia ciptakan.",
    target: 3,
    virtue: "HR. Muslim: Dibaca 3 kali di waktu petang untuk penjagaan di malam hari.",
    period: "petang",
  },
  {
    id: "istighfar-harian",
    title: "Istighfar Penutup",
    arabic: "أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ",
    latin: "Astaghfirullaaha wa atuubu ilaih.",
    translation: "Aku memohon ampun kepada Allah dan bertaubat kepada-Nya.",
    target: 33,
    virtue: "HR. Bukhari & Muslim: Rasulullah senantiasa beristighfar setiap hari.",
    period: "both",
  },
];

export function getDzikirByPeriod(period: DzikirPeriod): DzikirItem[] {
  return DZIKIR_ITEMS.filter((item) => item.period === "both" || item.period === period);
}
