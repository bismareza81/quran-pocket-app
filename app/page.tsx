"use client";
import React, { useState, useEffect, useRef } from "react";
import { BookOpen, ChevronRight, Loader2, Clock, MapPin, Lightbulb, RefreshCw, BookmarkCheck, Play, Pause, Volume2, Repeat, Search, ArrowLeft, Home, Heart, X, AlertCircle, Calendar, Hash } from 'lucide-react';

// API Configuration
const API_BASE_URL = "https://equran.id/api/v2";

// Types
type Surah = {
  nomor: number;
  nama: string;
  namaLatin: string;
  arti: string;
  jumlahAyat: number;
};

type Ayat = {
  nomorAyat: number;
  teksArab: string;
  teksIndonesia?: string;
  teksLatin?: string;
  audio?: Record<string, string>;
};

type SurahDetail = {
  nomor: number;
  nama: string;
  namaLatin: string;
  arti: string;
  jumlahAyat: number;
  ayat: Ayat[];
};

export default function App() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [filteredSurahs, setFilteredSurahs] = useState<Surah[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSurah, setSelectedSurah] = useState<number | null>(null);
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'mushaf' | 'list'>('mushaf');
  const [prayerTimes, setPrayerTimes] = useState<Record<string, string> | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [locationName, setLocationName] = useState<string>('Jakarta');
  const [searchCity, setSearchCity] = useState<string>('');
  const [playingAudio, setPlayingAudio] = useState<{ ayat: number; url: string; surahNo: number } | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isAutoPlay, setIsAutoPlay] = useState<boolean>(true);
  const [dailyInspiration, setDailyInspiration] = useState<{ text: string; arabic?: string; source?: string } | null>(null);
  const [lastRead, setLastRead] = useState<{ nomorSurah: number; namaSurah: string; nomorAyat: number } | null>(null);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [showJumpMenu, setShowJumpMenu] = useState<boolean>(false);
  const [jumpAyatInput, setJumpAyatInput] = useState<string>("");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayatRefs = useRef<Record<number, HTMLElement | null>>({});

  // Optimized Smooth Scroll Function
  const scrollToAyat = (nomorAyat: number) => {
    const target = ayatRefs.current[nomorAyat];
    if (target) {
      target.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center',
        inline: 'nearest'
      });
      setShowJumpMenu(false);
      setJumpAyatInput("");
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpAyatInput || '', 10);
    if (!surahDetail) return;
    if (Number.isFinite(num) && num > 0 && num <= surahDetail.jumlahAyat) {
      scrollToAyat(num);
    }
  };

  // Initialize
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio();
    }
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    setIsHydrated(true);

    const savedLastRead = localStorage.getItem('quran_bookmark_v1');
    if (savedLastRead) setLastRead(JSON.parse(savedLastRead));

    fetchInitialData();
    fetchPrayerTimes(locationName);
    fetchDailyInspiration();
    return () => clearInterval(timer);
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/surat`);
      const data = await res.json();
      if (data?.data) {
        setSurahs(data.data);
        setFilteredSurahs(data.data);
      }
    } catch (e) {
      setErrorMsg("Koneksi gagal. Silakan periksa internet Anda.");
    } finally {
      setLoading(false);
    }
  };

  const fetchPrayerTimes = async (city: string) => {
    try {
      const res = await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${city}&country=Indonesia&method=11`);
      const data = await res.json();
      if (data.data) {
        setPrayerTimes(data.data.timings);
        setLocationName(city);
      }
    } catch (e) {
      console.error("Gagal memuat waktu shalat");
    }
  };

  const fetchDailyInspiration = async () => {
    const randomSurah = Math.floor(Math.random() * 114) + 1;
    try {
      const res = await fetch(`${API_BASE_URL}/surat/${randomSurah}`);
      const data = await res.json();
      if (data?.data) {
        const randomAyatIdx = Math.floor(Math.random() * data.data.ayat.length);
        const ayat = data.data.ayat[randomAyatIdx];
        setDailyInspiration({
          text: ayat.teksIndonesia,
          arabic: ayat.teksArab,
          source: `QS. ${data.data.namaLatin}: ${ayat.nomorAyat}`
        });
      }
    } catch (e) {}
  };

  const loadSurahDetail = async (nomor: number) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/surat/${nomor}`);
      const data = await res.json();
      if (data?.data) {
        setSurahDetail(data.data);
        setSelectedSurah(nomor);
        window.scrollTo(0, 0);
      }
    } catch (e) {
      setErrorMsg("Gagal memuat isi surat.");
    } finally {
      setLoading(false);
    }
  };

  // Optimized Audio Function with Ibrahim Al-Dossari (03)
  const toggleAudio = async (ayat: Ayat) => {
    if (!audioRef.current) return;
    if (!surahDetail) return;
    // Menggunakan qari Ibrahim Al-Dossari (kode 03)
    const url = ayat.audio?.["03"] || '';
    if (!url) return;
    
    if (playingAudio?.url === url) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    } else {
      audioRef.current.pause();
      audioRef.current.src = url;
      setPlayingAudio({ ayat: ayat.nomorAyat, url, surahNo: surahDetail.nomor });
      audioRef.current.play().catch(e => console.error("Audio play error", e));
      setIsPlaying(true);
      scrollToAyat(ayat.nomorAyat);
    }
  };

  useEffect(() => {
    if (!audioRef.current) return;
    const handleEnded = () => {
      setIsPlaying(false);
      if (isAutoPlay && surahDetail && playingAudio) {
        const nextAyat = surahDetail.ayat.find(a => a.nomorAyat === playingAudio.ayat + 1);
        if (nextAyat) {
          // Delay sedikit agar transisi halus
          setTimeout(() => toggleAudio(nextAyat), 600);
        }
      }
    };
    audioRef.current.addEventListener('ended', handleEnded);
    return () => audioRef.current?.removeEventListener('ended', handleEnded);
  }, [playingAudio, isAutoPlay, surahDetail]);

  const handleSearchSurah = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = surahs.filter(s => 
      s.namaLatin.toLowerCase().includes(query) || 
      s.nomor.toString().includes(query)
    );
    setFilteredSurahs(filtered);
  };

  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCity.trim()) {
      fetchPrayerTimes(searchCity);
      setSearchCity("");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans selection:bg-amber-100">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;700&family=Inter:wght@300;400;600;700&display=swap');
        
        body { font-family: 'Inter', sans-serif; }

        .mushaf-font { 
          font-family: 'Amiri', serif; 
          direction: rtl;
        }

        .mushaf-wrapper {
          text-align: justify;
          line-height: 2.8;
          word-spacing: 2px;
        }

        .ayat-text {
          display: inline;
          margin: 0;
          padding: 0;
          transition: background-color 0.4s ease, box-shadow 0.4s ease;
        }

        .ayat-active {
          background-color: rgba(245, 158, 11, 0.15);
          border-radius: 8px;
          box-shadow: 0 0 15px rgba(245, 158, 11, 0.1);
        }

        .ayat-number-box {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          margin: 0 12px;
          position: relative;
          vertical-align: middle;
          cursor: pointer;
          transform: translateY(-2px);
        }

        .ayat-number-bg {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 2px solid #d4d4d8;
          border-radius: 50% 15% 50% 15%;
          transform: rotate(45deg);
          transition: all 0.3s ease;
          background: white;
        }

        .active-num .ayat-number-bg {
          border-color: #f59e0b;
          background: #fffbeb;
          box-shadow: 0 0 10px rgba(245, 158, 11, 0.3);
        }

        .ayat-number-val {
          position: relative;
          font-family: 'Inter', sans-serif;
          font-weight: 800;
          font-size: 11px;
          color: #52525b;
          direction: ltr;
        }

        .gradient-text {
          background: linear-gradient(135deg, #1e293b 0%, #3b82f6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}} />

      {/* Header */}
      <header className="fixed top-0 inset-x-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {surahDetail ? (
            <button onClick={() => { setSurahDetail(null); setShowJumpMenu(false); }} className="p-2 hover:bg-slate-50 rounded-full transition-all">
              <ArrowLeft size={20} />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">☪︎</div>
              <span className="font-bold tracking-tight text-slate-800">An-Nur/Nurul Qur'an Digital 🌙</span>
            </div>
          )}
        </div>
        
        {surahDetail && (
          <div className="flex bg-slate-100 p-1 rounded-xl items-center">
            <button onClick={() => setViewMode('mushaf')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'mushaf' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>Mushaf</button>
            <button onClick={() => setViewMode('list')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>Terjemahan</button>
            <div className="w-px h-4 bg-slate-300 mx-2"></div>
            <button 
              onClick={() => setShowJumpMenu(!showJumpMenu)} 
              className={`p-1.5 rounded-lg transition-all ${showJumpMenu ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              title="Lompat ke Ayat"
            >
              <Hash size={16} />
            </button>
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Waktu Setempat</span>
            <span className="text-sm font-bold text-slate-700">{isHydrated ? currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--'}</span>
          </div>
          <button className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><Heart size={20}/></button>
        </div>
      </header>

      {/* Jump to Ayat Menu (Search Bar Mode) */}
      {showJumpMenu && surahDetail && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-60 bg-white border border-slate-100 shadow-2xl rounded-3xl p-6 w-[90vw] max-w-sm animate-in fade-in zoom-in-95 duration-200">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
              <Hash size={16} className="text-blue-600" /> Lompat ke Ayat
            </h4>
            <button onClick={() => setShowJumpMenu(false)} className="text-slate-400 hover:text-slate-900"><X size={18}/></button>
          </div>
          <form onSubmit={handleJumpSubmit} className="relative">
            <input 
              autoFocus
              type="number" 
              min="1"
              max={surahDetail.jumlahAyat}
              placeholder={`Masukkan nomor ayat (1 - ${surahDetail.jumlahAyat})`}
              className="w-full bg-slate-50 border border-slate-200 py-4 px-6 rounded-2xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all font-bold text-center text-lg"
              value={jumpAyatInput}
              onChange={(e) => setJumpAyatInput(e.target.value)}
            />
            <button 
              type="submit"
              className="mt-4 w-full bg-blue-600 text-white font-bold py-3 rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
            >
              Lompat Sekarang
            </button>
          </form>
        </div>
      )}

      <div className="pt-16">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
            <Loader2 className="animate-spin text-blue-600" size={40} />
            <p className="text-sm font-medium text-slate-400 tracking-widest uppercase">Memuat Mushaf...</p>
          </div>
        ) : !surahDetail ? (
          <div className="max-w-6xl mx-auto px-6 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Hero Section */}
              <div className="lg:col-span-2 bg-linear-to-br from-slate-900 to-slate-800 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-80">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-blue-400 mb-6 uppercase tracking-[0.2em] text-[10px] font-bold">
                    <MapPin size={12}/> {locationName} • <Clock size={12}/> {isHydrated ? currentTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }) : '---'}
                  </div>
                  {lastRead ? (
                    <div className="cursor-pointer group" onClick={() => loadSurahDetail(lastRead.nomorSurah)}>
                      <p className="text-slate-400 text-sm mb-2">Lanjutkan Membaca</p>
                      <h2 className="text-5xl font-bold mb-4 flex items-center gap-4 group-hover:translate-x-2 transition-transform leading-tight">
                        {lastRead.namaSurah} <ChevronRight className="opacity-30" size={40}/>
                      </h2>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider">Ayat {lastRead.nomorAyat}</div>
                    </div>
                  ) : (
                    <div className="cursor-pointer" onClick={() => loadSurahDetail(1)}>
                      <h2 className="text-5xl font-bold mb-4">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</h2>
                      <p className="text-slate-400 max-w-md italic">"Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang."</p>
                    </div>
                  )}
                </div>
                <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
              </div>

              {/* Widget Waktu Shalat */}
              <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2"><Calendar size={18} className="text-blue-600"/> Waktu Shalat</h3>
                  <form onSubmit={handleCitySearch} className="relative">
                    <input 
                      type="text" 
                      placeholder="Cari Kota..."
                      value={searchCity}
                      onChange={(e) => setSearchCity(e.target.value)}
                      className="bg-slate-50 border-none text-[10px] py-1 pl-3 pr-8 rounded-full w-24 focus:w-32 transition-all outline-none font-bold"
                    />
                    <Search size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"/>
                  </form>
                </div>
                
                {prayerTimes ? (
                  <div className="grid grid-cols-2 gap-3 flex-1">
                    {[
                      {label: 'Imsyak', time: prayerTimes.Imsak},
                      {label: 'Subuh', time: prayerTimes.Fajr},
                      {label: 'Dzuhur', time: prayerTimes.Dhuhr},
                      {label: 'Ashar', time: prayerTimes.Asr},
                      {label: 'Maghrib', time: prayerTimes.Maghrib},
                      {label: 'Isya', time: prayerTimes.Isha},
                    ].map((p, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-2xl flex flex-col items-center justify-center border border-transparent hover:border-blue-100 transition-all">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{p.label}</span>
                        <span className="text-sm font-black text-slate-800">{p.time}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-300 italic text-sm">Memuat jadwal...</div>
                )}
              </div>
            </div>

            {/* Inspirasi Harian */}
            {dailyInspiration && (
              <div className="bg-amber-50/50 border border-amber-100 rounded-4xl p-8 mb-12 flex flex-col md:flex-row items-center gap-8">
                <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 shrink-0">
                  <Lightbulb size={24} />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <p className="text-amber-900 font-medium leading-relaxed mb-2">"{dailyInspiration.text}"</p>
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-[0.2em]">{dailyInspiration.source}</p>
                </div>
                <button onClick={fetchDailyInspiration} className="p-3 text-amber-400 hover:text-amber-600 transition-all hover:rotate-180 duration-500">
                  <RefreshCw size={20} />
                </button>
              </div>
            )}

            {/* Search */}
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h3 className="text-2xl font-bold text-slate-800">Daftar Surat</h3>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={18}/>
                <input 
                  type="text" 
                  placeholder="Cari surat atau nomor..."
                  className="bg-white border border-slate-200 py-3 pl-12 pr-6 rounded-2xl w-full md:w-80 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all"
                  value={searchQuery}
                  onChange={handleSearchSurah}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSurahs.map(s => (
                <button 
                  key={s.nomor} 
                  onClick={() => loadSurahDetail(s.nomor)}
                  className="bg-white border border-slate-100 p-6 rounded-4xl text-left hover:border-blue-100 hover:shadow-xl hover:shadow-blue-500/5 transition-all group flex items-center justify-between"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center font-bold text-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                      {s.nomor}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{s.namaLatin}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{s.arti} • {s.jumlahAyat} Ayat</p>
                    </div>
                  </div>
                  <span className="mushaf-font text-2xl text-slate-300 group-hover:text-blue-900 transition-colors">{s.nama}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto px-6 py-16">
            <div className="text-center mb-16">
              <p className="text-xs font-black text-blue-600 uppercase tracking-[0.4em] mb-4">{surahDetail.arti}</p>
              <h1 className="mushaf-font text-7xl text-slate-900 mb-6">{surahDetail.nama}</h1>
              <div className="h-1 w-20 bg-slate-200 mx-auto rounded-full"></div>
            </div>

            {viewMode === 'mushaf' ? (
              <div className="mushaf-wrapper mushaf-font">
                {surahDetail.nomor !== 1 && (
                  <div className="text-center text-4xl mb-12 text-slate-800">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
                )}
                <div className="text-[42px] leading-[2.6]">
                  {surahDetail.ayat.map((a) => {
                    const isAyatActive = playingAudio?.ayat === a.nomorAyat;
                    return (
                      <React.Fragment key={a.nomorAyat}>
                        <span 
                          ref={(el) => { ayatRefs.current[a.nomorAyat] = el; }}
                          className={`ayat-text ${isAyatActive ? 'ayat-active' : ''}`}
                        >
                          {a.teksArab}
                        </span>
                        <div 
                          className={`ayat-number-box ${isAyatActive ? 'active-num' : ''}`}
                          onClick={() => {
                            toggleAudio(a);
                            const bm = { nomorSurah: surahDetail.nomor, namaSurah: surahDetail.namaLatin, nomorAyat: a.nomorAyat };
                            setLastRead(bm);
                            localStorage.setItem('quran_bookmark_v1', JSON.stringify(bm));
                          }}
                        >
                          <div className="ayat-number-bg"></div>
                          <span className="ayat-number-val">{a.nomorAyat}</span>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-12">
                {surahDetail.ayat.map((a) => (
                  <div 
                    key={a.nomorAyat} 
                    ref={(el) => { ayatRefs.current[a.nomorAyat] = el; }}
                    className={`group flex flex-col gap-6 p-8 rounded-4xl transition-all border border-transparent ${playingAudio?.ayat === a.nomorAyat ? 'bg-blue-50 border-blue-100 shadow-xl' : 'hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-100'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${playingAudio?.ayat === a.nomorAyat ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'}`}>
                        {a.nomorAyat}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => toggleAudio(a)} className={`p-2 transition-colors ${playingAudio?.ayat === a.nomorAyat ? 'text-blue-600' : 'text-slate-300 hover:text-blue-600'}`}>
                          {playingAudio?.ayat === a.nomorAyat && isPlaying ? <Pause size={20}/> : <Play size={20}/>}
                        </button>
                      </div>
                    </div>
                    <div className="mushaf-font text-4xl text-right text-slate-900 leading-loose">{a.teksArab}</div>
                    <div className="space-y-2">
                      <p className="text-blue-600 text-sm font-medium italic" dangerouslySetInnerHTML={{__html: a.teksLatin || ''}}></p>
                      <p className="text-slate-600 leading-relaxed">{a.teksIndonesia}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-40 mb-20 px-6">
          <div className="max-w-xl mx-auto text-center relative pt-16 border-t border-slate-100">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#FAFAFA] px-6">
              <Heart className="text-red-500 animate-pulse" fill="currentColor" size={28} />
            </div>
            <div className="space-y-6">
              <p className="text-slate-600 text-lg md:text-xl font-light italic leading-relaxed">
                "Cahaya Al-Qur'an ini didekasikan dengan sepenuh cinta untuk keteduhan hatiku, <span className="font-bold not-italic gradient-text">Nikmatus Sholikah</span>, serta pelita masa depanku, <span className="font-bold not-italic gradient-text">Altaïr Ibnu Sina</span>."
              </p>
              <div className="inline-block bg-slate-100/80 px-8 py-2.5 rounded-full">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
                  © 2026 Dari hati seorang ayah untuk keluarga kecilnya
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Audio Player Popover */}
      {playingAudio && (
        <div className="fixed bottom-8 inset-x-0 flex justify-center z-60 px-6">
          <div className="bg-white/90 backdrop-blur-xl shadow-2xl border border-slate-100 rounded-4xl px-8 py-4 flex items-center gap-8 animate-in slide-in-from-bottom-10">
            <div className="flex items-center gap-4 border-r border-slate-100 pr-8">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white"><Volume2 size={20}/></div>
              <div className="text-left">
                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest leading-none mb-1">{surahDetail?.namaLatin}</p>
                <p className="text-sm font-bold text-slate-900">Ayat {playingAudio.ayat}</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <button onClick={() => setIsAutoPlay(!isAutoPlay)} className={`p-2 transition-colors ${isAutoPlay ? 'text-blue-600' : 'text-slate-300'}`} title="Putar Otomatis"><Repeat size={20}/></button>
              <button onClick={() => isPlaying ? audioRef.current?.pause() : audioRef.current?.play()} className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:scale-105 transition-all shadow-lg shadow-blue-200">
                {isPlaying ? <Pause size={24} fill="currentColor"/> : <Play size={24} fill="currentColor" className="ml-1"/>}
              </button>
              <button onClick={() => setPlayingAudio(null)} className="p-2 text-slate-300 hover:text-slate-900 transition-colors"><X size={20}/></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}