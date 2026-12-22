"use client";

import React, { useState } from "react";
import {
  Search,
  Sparkles,
  Loader2,
  BookOpen,
  FileText,
  Heart,
  SlidersHorizontal,
  ArrowRight,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { VectorResultItem, VectorResultType } from "@/lib/types";

const VECTOR_API_URL = "https://equran.id/api/vector";

const SUGGESTIONS = [
  "perintah berbakti kepada orang tua",
  "ayat tentang sabar dan salat",
  "doa perlindungan dari kesedihan dan hutang",
  "tafsir keutamaan salat subuh",
  "surat tentang hari kiamat dan hisab",
  "doa memohon ilmu yang bermanfaat",
  "penciptaan langit bumi dan alam semesta",
];

interface SemanticSearchSectionProps {
  onOpenSurahAndAyat: (surahNo: number, ayatNo?: number) => void;
  onNavigateToDoa: () => void;
}

export default function SemanticSearchSection({
  onOpenSurahAndAyat,
  onNavigateToDoa,
}: SemanticSearchSectionProps) {
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<VectorResultItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  // Filters
  const [selectedType, setSelectedType] = useState<"semua" | VectorResultType>("semua");
  const [limit, setLimit] = useState<number>(6);
  const [minScore, setMinScore] = useState<number>(0.35);
  const [showOptions, setShowOptions] = useState<boolean>(false);
  const [expandedTafsir, setExpandedTafsir] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSearch = async (searchQuery: string = query) => {
    const q = searchQuery.trim();
    if (!q) return;

    setLoading(true);
    setErrorMsg(null);
    setHasSearched(true);

    try {
      const body: Record<string, unknown> = {
        cari: q,
        batas: limit,
        skorMin: minScore,
      };
      if (selectedType !== "semua") {
        body.tipe = [selectedType];
      }

      const res = await fetch(VECTOR_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error(`HTTP Error: ${res.status}`);
      }

      const json = await res.json();
      if (Array.isArray(json?.hasil)) {
        setResults(json.hasil);
      } else {
        setResults([]);
      }
    } catch {
      setErrorMsg("Gagal melakukan pencarian semantik. Silakan periksa jaringan internet Anda.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  const handleApplySuggestion = (s: string) => {
    setQuery(s);
    handleSearch(s);
  };

  const toggleTafsirExpand = (idx: number) => {
    setExpandedTafsir((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1800);
    } catch {}
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
      {/* Editorial Header */}
      <div className="border-b border-[#E5DEC9] dark:border-[#2C332D] pb-6 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E] dark:text-[#E6C78B]">
          <Sparkles size={14} className="text-[#14532D] dark:text-[#34D399]" />
          <span>Pencarian Semantik Berbasis AI Vector (equran.id)</span>
        </div>
        <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1C1917] dark:text-[#EFE9DA] text-balance">
          Temukan Makna dengan Bahasa Sehari-hari
        </h2>
        <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] max-w-2xl leading-relaxed">
          Tanyakan topik atau pertanyaan apa saja dalam bahasa natural. Sistem vector embedding akan mencocokkan semantik ayat, surat, tafsir Kemenag, dan doa yang paling relevan.
        </p>
      </div>

      {/* Search Input & Controls */}
      <div className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-5 md:p-6 space-y-4">
        <form onSubmit={handleSubmit} className="relative flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#78716C] dark:text-[#A8A29E]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: perintah berbakti kepada orang tua, ayat sabar dalam cobaan, doa kesembuhan..."
              className="w-full bg-[#FAF7F0] dark:bg-[#141815] border border-[#DFD5C0] dark:border-[#313832] rounded-xl py-3 pl-11 pr-4 text-sm text-[#1C1917] dark:text-[#EFE9DA] placeholder:text-[#A8A29E] dark:placeholder:text-[#78716C] outline-none focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/10 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowOptions((v) => !v)}
              className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                showOptions
                  ? "bg-[#14532D] text-[#FAF7F0] border-[#14532D]"
                  : "bg-[#F3EDE0] dark:bg-[#232924] text-[#57534E] dark:text-[#D6D0C4] border-[#DFD5C0] dark:border-[#313832] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E]"
              }`}
              title="Pengaturan filter pencarian"
              aria-label="Filter pencarian"
            >
              <SlidersHorizontal size={17} />
            </button>

            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap shadow-xs"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              <span>{loading ? "Mencari..." : "Cari Semantik"}</span>
            </button>
          </div>
        </form>

        {/* Expandable Options Strip */}
        {showOptions && (
          <div className="pt-4 border-t border-[#EFE9D8] dark:border-[#2C332D] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-[#44403C] dark:text-[#D6D0C4]">Tipe Hasil</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as "semua" | VectorResultType)}
                className="w-full bg-[#FAF7F0] dark:bg-[#141815] border border-[#DFD5C0] dark:border-[#313832] rounded-lg px-3 py-2 text-xs font-medium text-[#1C1917] dark:text-[#EFE9DA] outline-none focus:border-[#14532D]"
              >
                <option value="semua">Semua (Surat, Ayat, Tafsir, Doa)</option>
                <option value="ayat">Ayat Al-Qur&apos;an</option>
                <option value="tafsir">Tafsir Kemenag</option>
                <option value="surat">Surat Al-Qur&apos;an</option>
                <option value="doa">Doa &amp; Dzikir</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-[#44403C] dark:text-[#D6D0C4]">Batas Hasil (Maks 10)</label>
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="w-full bg-[#FAF7F0] dark:bg-[#141815] border border-[#DFD5C0] dark:border-[#313832] rounded-lg px-3 py-2 text-xs font-medium text-[#1C1917] dark:text-[#EFE9DA] outline-none focus:border-[#14532D]"
              >
                <option value={3}>3 Hasil Teratas</option>
                <option value={5}>5 Hasil Teratas</option>
                <option value={8}>8 Hasil Teratas</option>
                <option value={10}>10 Hasil Teratas</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-[#44403C] dark:text-[#D6D0C4]">
                Ambang Relevansi Min: <span className="tabular-nums">{Math.round(minScore * 100)}%</span>
              </label>
              <input
                type="range"
                min="0.2"
                max="0.7"
                step="0.05"
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="w-full accent-[#14532D] cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Suggestion Chips */}
        <div className="space-y-2 pt-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C] dark:text-[#A8A29E]">
            Contoh Pertanyaan Semantik:
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleApplySuggestion(s)}
                className="text-xs px-3 py-1.5 rounded-lg bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA] transition-colors cursor-pointer text-left"
              >
                &ldquo;{s}&rdquo;
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results View */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#78716C] dark:text-[#A8A29E]">
          <Loader2 className="animate-spin text-[#14532D] dark:text-[#34D399]" size={36} />
          <p className="text-xs font-semibold uppercase tracking-[0.2em]">
            Menganalisis Vector Semantik equran.id...
          </p>
        </div>
      ) : errorMsg ? (
        <div className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-8 text-center space-y-4">
          <p className="text-sm font-medium text-[#7F1D1D] dark:text-[#FCA5A5]">{errorMsg}</p>
          <button
            onClick={() => handleSearch()}
            className="px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      ) : hasSearched && results.length === 0 ? (
        <div className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-12 text-center space-y-3">
          <p className="font-display text-2xl text-[#1C1917] dark:text-[#EFE9DA]">
            Tidak Ada Hasil yang Cocok
          </p>
          <p className="text-xs sm:text-sm text-[#78716C] dark:text-[#A8A29E] max-w-md mx-auto">
            Coba turunkan ambang batas relevansi di pengaturan filter atau gunakan kata kunci natural lainnya.
          </p>
        </div>
      ) : results.length > 0 ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#A8A29E] border-b border-[#E5DEC9] dark:border-[#2C332D] pb-3">
            <span>
              Ditemukan <strong className="text-[#1C1917] dark:text-[#EFE9DA] tabular-nums">{results.length}</strong> hasil paling relevan untuk &ldquo;{query}&rdquo;
            </span>
            <span className="hidden sm:inline">Diurutkan berdasarkan kemiripan makna</span>
          </div>

          <div className="space-y-4">
            {results.map((item, idx) => {
              const scorePct = Math.round((item.skor ?? 0) * 100);
              const cardId = `vector-${idx}`;
              const isCopied = copiedId === cardId;

              // 1. Tipe AYAT
              if (item.tipe === "ayat") {
                const a = item.data;
                const copyText = `${a.teks_arab}\n\n${a.terjemahan_id || a.terjemahan_en}\n(QS. ${a.nama_surat}: ${a.nomor_ayat})`;
                return (
                  <article
                    key={cardId}
                    className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 sm:p-7 space-y-4 hover:border-[#C9A96E] dark:hover:border-[#8F723B] transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-3">
                      <div className="flex items-center gap-2 text-xs">
                        <BookOpen size={14} className="text-[#14532D] dark:text-[#6EE7B7]" />
                        <span className="font-semibold text-[#14532D] dark:text-[#6EE7B7]">
                          Ayat Al-Qur&apos;an
                        </span>
                        <span className="text-[#78716C] dark:text-[#A8A29E]">· QS. {a.nama_surat}: {a.nomor_ayat}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-[#8C6A2E] dark:text-[#E6C78B] tabular-nums">
                          Relevansi {scorePct}% · {item.relevansi || "Tinggi"}
                        </span>
                        <button
                          onClick={() => handleCopy(copyText, cardId)}
                          className="p-1.5 rounded-md hover:bg-[#F3EDE0] dark:hover:bg-[#232924] text-[#78716C] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA] transition-colors cursor-pointer"
                          title="Salin teks ayat"
                        >
                          {isCopied ? <Check size={14} className="text-[#14532D] dark:text-[#6EE7B7]" /> : <Copy size={14} />}
                        </button>
                      </div>
                    </div>

                    <p className="mushaf-font text-2xl sm:text-3xl text-right leading-loose text-[#1C1917] dark:text-[#EFE9DA]">
                      {a.teks_arab}
                    </p>

                    <div className="space-y-1.5 max-w-3xl">
                      {a.teks_latin && (
                        <p className="text-xs sm:text-sm font-medium italic text-[#14532D] dark:text-[#6EE7B7]">
                          {a.teks_latin}
                        </p>
                      )}
                      <p className="text-sm text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
                        &ldquo;{a.terjemahan_id || a.terjemahan_en}&rdquo;
                      </p>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => onOpenSurahAndAyat(a.id_surat, a.nomor_ayat)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
                      >
                        <span>Buka Ayat di Mushaf</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </article>
                );
              }

              // 2. Tipe TAFSIR
              if (item.tipe === "tafsir") {
                const t = item.data;
                const isExpanded = !!expandedTafsir[idx];
                const content = t.isi || "";
                const isLong = content.length > 280;
                const displayText = isLong && !isExpanded ? content.slice(0, 280) + "..." : content;

                return (
                  <article
                    key={cardId}
                    className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 sm:p-7 space-y-4 hover:border-[#C9A96E] dark:hover:border-[#8F723B] transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-3">
                      <div className="flex items-center gap-2 text-xs">
                        <FileText size={14} className="text-[#8C6A2E] dark:text-[#E6C78B]" />
                        <span className="font-semibold text-[#8C6A2E] dark:text-[#E6C78B]">
                          Tafsir Kemenag
                        </span>
                        <span className="text-[#78716C] dark:text-[#A8A29E]">· QS. {t.nama_surat}: {t.nomor_ayat}</span>
                      </div>

                      <span className="text-[11px] font-semibold text-[#8C6A2E] dark:text-[#E6C78B] tabular-nums">
                        Relevansi {scorePct}% · {item.relevansi || "Tinggi"}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm text-[#44403C] dark:text-[#D6D0C4] leading-relaxed whitespace-pre-line">
                        {displayText}
                      </p>
                      {isLong && (
                        <button
                          onClick={() => toggleTafsirExpand(idx)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C6A2E] dark:text-[#E6C78B] hover:underline cursor-pointer"
                        >
                          <span>{isExpanded ? "Tampilkan Lebih Sedikit" : "Baca Selengkapnya"}</span>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      )}
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => onOpenSurahAndAyat(t.id_surat, t.nomor_ayat)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
                      >
                        <span>Lihat Ayat &amp; Tafsir di Mushaf</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </article>
                );
              }

              // 3. Tipe SURAT
              if (item.tipe === "surat") {
                const s = item.data;
                return (
                  <article
                    key={cardId}
                    className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 sm:p-7 space-y-4 hover:border-[#C9A96E] dark:hover:border-[#8F723B] transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-3">
                      <div className="flex items-center gap-2 text-xs">
                        <BookOpen size={14} className="text-[#14532D] dark:text-[#6EE7B7]" />
                        <span className="font-semibold text-[#14532D] dark:text-[#6EE7B7]">
                          Informasi Surat
                        </span>
                        <span className="text-[#78716C] dark:text-[#A8A29E] tabular-nums">· Surat #{s.id_surat}</span>
                      </div>

                      <span className="text-[11px] font-semibold text-[#8C6A2E] dark:text-[#E6C78B] tabular-nums">
                        Relevansi {scorePct}% · {item.relevansi || "Tinggi"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
                          {s.nama} ({s.arti})
                        </h3>
                        <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1 tabular-nums">
                          {s.tempat_turun} · {s.jumlah_ayat} Ayat
                        </p>
                      </div>
                      <span className="mushaf-font text-3xl text-[#57534E] dark:text-[#D6D0C4]">
                        {s.nama_arab}
                      </span>
                    </div>

                    {s.deskripsi && (
                      <p className="text-xs sm:text-sm text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
                        {s.deskripsi}
                      </p>
                    )}

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => onOpenSurahAndAyat(s.id_surat)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
                      >
                        <span>Buka Surat di Mushaf</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </article>
                );
              }

              // 4. Tipe DOA
              if (item.tipe === "doa") {
                const d = item.data;
                const copyText = `${d.judul}\n\n${d.teks_arab}\n\n${d.terjemahan}\n(${d.grup})`;
                return (
                  <article
                    key={cardId}
                    className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 sm:p-7 space-y-4 hover:border-[#C9A96E] dark:hover:border-[#8F723B] transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-3">
                      <div className="flex items-center gap-2 text-xs">
                        <Heart size={14} className="text-[#14532D] dark:text-[#6EE7B7]" />
                        <span className="font-semibold text-[#14532D] dark:text-[#6EE7B7]">
                          Doa &amp; Dzikir
                        </span>
                        <span className="text-[#78716C] dark:text-[#A8A29E]">· {d.grup}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-[#8C6A2E] dark:text-[#E6C78B] tabular-nums">
                          Relevansi {scorePct}% · {item.relevansi || "Tinggi"}
                        </span>
                        <button
                          onClick={() => handleCopy(copyText, cardId)}
                          className="p-1.5 rounded-md hover:bg-[#F3EDE0] dark:hover:bg-[#232924] text-[#78716C] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA] transition-colors cursor-pointer"
                          title="Salin doa"
                        >
                          {isCopied ? <Check size={14} className="text-[#14532D] dark:text-[#6EE7B7]" /> : <Copy size={14} />}
                        </button>
                      </div>
                    </div>

                    <h3 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
                      {d.judul}
                    </h3>

                    {d.teks_arab && (
                      <p className="mushaf-font text-2xl sm:text-3xl text-right leading-loose text-[#1C1917] dark:text-[#EFE9DA]">
                        {d.teks_arab}
                      </p>
                    )}

                    <div className="space-y-1.5 max-w-3xl">
                      {d.teks_latin && (
                        <p className="text-xs sm:text-sm font-medium italic text-[#14532D] dark:text-[#6EE7B7]">
                          {d.teks_latin}
                        </p>
                      )}
                      {d.terjemahan && (
                        <p className="text-sm text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
                          &ldquo;{d.terjemahan}&rdquo;
                        </p>
                      )}
                      {d.catatan && (
                        <p className="text-xs text-[#78716C] dark:text-[#A8A29E] italic">{d.catatan}</p>
                      )}
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={onNavigateToDoa}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
                      >
                        <span>Jelajahi di Kumpulan Doa</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </article>
                );
              }

              return null;
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
