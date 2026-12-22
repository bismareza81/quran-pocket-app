"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Loader2,
  Bookmark,
  Copy,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import { DoaItem } from "@/lib/types";

const DOA_API_URL = "https://equran.id/api/doa";
const DOA_BOOKMARK_KEY = "quran_doa_bookmarks_v1";

type QuickTab =
  | "Semua"
  | "Dzikir & Istighfar"
  | "Shalat & Adzan"
  | "Tidur & Bangun"
  | "Rumah & Perjalanan"
  | "Perlindungan"
  | "Keluarga & Akhlak"
  | "Tersimpan";

const QUICK_TABS: QuickTab[] = [
  "Semua",
  "Dzikir & Istighfar",
  "Shalat & Adzan",
  "Tidur & Bangun",
  "Rumah & Perjalanan",
  "Perlindungan",
  "Keluarga & Akhlak",
  "Tersimpan",
];

function matchesQuickTab(item: DoaItem, tab: QuickTab, savedIds: number[]): boolean {
  if (tab === "Semua") return true;
  if (tab === "Tersimpan") return savedIds.includes(item.id);
  const g = item.grup.toLowerCase();
  const n = item.nama.toLowerCase();
  const tags = (item.tag || []).join(" ").toLowerCase();

  switch (tab) {
    case "Dzikir & Istighfar":
      return g.includes("dzikir") || g.includes("istighfar") || n.includes("dzikir") || tags.includes("dzikir");
    case "Shalat & Adzan":
      return g.includes("shalat") || g.includes("adzan") || g.includes("wudhu");
    case "Tidur & Bangun":
      return g.includes("tidur") || tags.includes("tidur");
    case "Rumah & Perjalanan":
      return g.includes("rumah") || g.includes("perjalanan") || g.includes("makan");
    case "Perlindungan":
      return g.includes("perlindungan") || g.includes("berlindung") || g.includes("fenomena");
    case "Keluarga & Akhlak":
      return (
        g.includes("orang tua") ||
        g.includes("istri") ||
        g.includes("anak") ||
        g.includes("pernikahan") ||
        g.includes("akhlak")
      );
    default:
      return true;
  }
}

export default function DoaDzikirSection() {
  const [items, setItems] = useState<DoaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTab, setActiveTab] = useState<QuickTab>("Semua");
  const [selectedGroup, setSelectedGroup] = useState<string>("Semua Grup");
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [tasbihCounts, setTasbihCounts] = useState<Record<number, number>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(24);

  const fetchDoa = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(DOA_API_URL);
      if (!res.ok) throw new Error("Gagal memuat data doa");
      const json = await res.json();
      if (Array.isArray(json?.data)) {
        setItems(json.data);
      } else {
        throw new Error("Format data doa tidak valid");
      }
    } catch {
      setErrorMsg("Tidak dapat terhubung ke layanan Doa & Dzikir equran.id.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(DOA_BOOKMARK_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setSavedIds(parsed);
        }
      } catch {}
      fetchDoa();
    });
  }, []);

  const allGroups = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.grup)));
    return ["Semua Grup", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (!matchesQuickTab(item, activeTab, savedIds)) return false;
      if (selectedGroup !== "Semua Grup" && item.grup !== selectedGroup) return false;
      if (!q) return true;
      return (
        item.nama.toLowerCase().includes(q) ||
        item.grup.toLowerCase().includes(q) ||
        item.idn.toLowerCase().includes(q) ||
        item.tr.toLowerCase().includes(q) ||
        (item.tag || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, activeTab, selectedGroup, searchQuery, savedIds]);

  const toggleSave = (id: number) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(DOA_BOOKMARK_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const incrementTasbih = (id: number) => {
    setTasbihCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const resetTasbih = (id: number) => {
    setTasbihCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const copyDoa = async (item: DoaItem) => {
    const text = `${item.nama}\n\n${item.ar}\n\n${item.tr}\n\n"${item.idn}"\n(${item.grup})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800);
    } catch {}
  };

  const shownItems = filteredItems.slice(0, visibleCount);

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DEC9] dark:border-[#2C332D] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E] dark:text-[#E6C78B] mb-2">
            Kumpulan Doa &amp; Dzikir Harian
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1C1917] dark:text-[#EFE9DA] text-balance">
            Doa Shahih &amp; Lafal Dzikir
          </h2>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E] mt-2 max-w-2xl leading-relaxed">
            Lengkap dengan teks Arab standar LPMQ, transliterasi, terjemahan Indonesia, riwayat hadits, serta penghitung dzikir.
          </p>
        </div>
        <div className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E] tabular-nums">
          {items.length > 0 ? `${filteredItems.length} dari ${items.length} Bacaan` : "Memuat koleksi..."}
        </div>
      </div>

      {/* Controls: Quick Tabs + Search & Group Select */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {QUICK_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setVisibleCount(24);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-[#14532D] text-[#FAF7F0]"
                    : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E]"
                }`}
              >
                {tab}
                {tab === "Tersimpan" && savedIds.length > 0 ? ` (${savedIds.length})` : ""}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C] dark:text-[#A8A29E]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(24);
              }}
              placeholder="Cari doa atau dzikir (misal: tidur, istighfar, safar, orang tua)..."
              className="w-full bg-[#FCF9F2] dark:bg-[#181C19] border border-[#DFD5C0] dark:border-[#313832] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#1C1917] dark:text-[#EFE9DA] placeholder:text-[#A8A29E] dark:placeholder:text-[#78716C] outline-none focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/10 transition-all"
            />
          </div>
          <select
            aria-label="Filter berdasarkan grup doa"
            value={selectedGroup}
            onChange={(e) => {
              setSelectedGroup(e.target.value);
              setVisibleCount(24);
            }}
            className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#DFD5C0] dark:border-[#313832] rounded-xl py-2.5 px-3.5 text-sm text-[#1C1917] dark:text-[#EFE9DA] outline-none focus:border-[#14532D] cursor-pointer"
          >
            {allGroups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading / Error / Empty / List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#78716C] dark:text-[#A8A29E]">
          <Loader2 className="animate-spin text-[#14532D] dark:text-[#34D399]" size={32} />
          <p className="text-sm font-medium">Memuat Doa &amp; Dzikir dari equran.id...</p>
        </div>
      ) : errorMsg ? (
        <div className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-8 text-center space-y-4">
          <p className="text-sm text-[#7F1D1D] dark:text-[#FCA5A5] font-medium">{errorMsg}</p>
          <button
            onClick={fetchDoa}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
          >
            <RefreshCw size={14} /> Muat Ulang
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-12 text-center space-y-3">
          <p className="font-display text-2xl text-[#1C1917] dark:text-[#EFE9DA]">
            Bacaan tidak ditemukan
          </p>
          <p className="text-sm text-[#78716C] dark:text-[#A8A29E]">
            Ubah kata kunci pencarian atau pilih kategori doa lainnya.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5">
            {shownItems.map((item) => {
              const isSaved = savedIds.includes(item.id);
              const isExpanded = !!expandedIds[item.id];
              const count = tasbihCounts[item.id] ?? 0;
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  className="bg-[#FCF9F2] dark:bg-[#181C19] border border-[#E5DEC9] dark:border-[#2C332D] rounded-2xl p-6 md:p-8 space-y-5 hover:border-[#C9A96E] dark:hover:border-[#8F723B] transition-colors"
                >
                  {/* Quiet Unboxed Header Metadata + Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#EFE9D8] dark:border-[#2C332D] pb-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E]">
                        <span>{item.grup}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">#{item.id}</span>
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#EFE9DA]">
                        {item.nama}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => copyDoa(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] transition-colors cursor-pointer whitespace-nowrap"
                        title="Salin doa"
                      >
                        {isCopied ? (
                          <Check size={14} className="text-[#14532D] dark:text-[#6EE7B7]" />
                        ) : (
                          <Copy size={14} />
                        )}
                        {isCopied ? "Tersalin" : "Salin"}
                      </button>
                      <button
                        onClick={() => toggleSave(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isSaved
                            ? "bg-[#14532D] text-[#FAF7F0]"
                            : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E]"
                        }`}
                        title={isSaved ? "Hapus dari tersimpan" : "Simpan doa"}
                      >
                        <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                        {isSaved ? "Tersimpan" : "Simpan"}
                      </button>
                    </div>
                  </div>

                  {/* Arabic Text in LPMQ Isep Misbah */}
                  <div className="mushaf-font text-3xl md:text-[34px] leading-[2.45] text-right text-[#1C1917] dark:text-[#EFE9DA] py-2">
                    {item.ar}
                  </div>

                  {/* Transliteration & Translation */}
                  <div className="space-y-2.5 max-w-4xl">
                    <p className="text-sm font-medium italic text-[#14532D] dark:text-[#6EE7B7] leading-relaxed">
                      {item.tr}
                    </p>
                    <p className="text-sm md:text-[15px] text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
                      &ldquo;{item.idn}&rdquo;
                    </p>
                  </div>

                  {/* Interactive Tasbih Counter & Hadith Source Toggle */}
                  <div className="pt-4 border-t border-[#EFE9D8] dark:border-[#2C332D] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => incrementTasbih(item.id)}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#14532D] text-[#FAF7F0] text-xs font-semibold hover:bg-[#166534] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                      >
                        <span>Hitung Dzikir</span>
                        <span className="tabular-nums font-bold px-1.5 py-0.5 rounded bg-white/15">
                          {count}×
                        </span>
                      </button>
                      {count > 0 && (
                        <button
                          onClick={() => resetTasbih(item.id)}
                          className="p-2 rounded-lg text-[#78716C] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#EFE9DA] hover:bg-[#F3EDE0] dark:hover:bg-[#232924] transition-colors cursor-pointer"
                          title="Reset hitungan"
                          aria-label="Reset hitungan dzikir"
                        >
                          <RotateCcw size={14} />
                        </button>
                      )}
                    </div>

                    {item.tentang && (
                      <button
                        onClick={() => toggleExpand(item.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6A2E] dark:text-[#E6C78B] hover:text-[#6B4F1D] dark:hover:text-[#F5E6C4] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{isExpanded ? "Tutup Keterangan & Dalil" : "Lihat Keterangan & Dalil"}</span>
                        {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                    )}
                  </div>

                  {isExpanded && item.tentang && (
                    <div className="bg-[#F5EFE2] dark:bg-[#202621] border border-[#E7DEC8] dark:border-[#2E362F] rounded-xl p-4 text-xs md:text-sm text-[#44403C] dark:text-[#D6D0C4] leading-relaxed whitespace-pre-line">
                      {item.tentang}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {filteredItems.length > visibleCount && (
            <div className="flex justify-center pt-2">
              <button
                onClick={() => setVisibleCount((c) => c + 24)}
                className="px-6 py-2.5 rounded-xl bg-[#F3EDE0] dark:bg-[#232924] border border-[#DFD5C0] dark:border-[#313832] text-xs font-semibold text-[#1C1917] dark:text-[#EFE9DA] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E] transition-colors cursor-pointer"
              >
                Tampilkan Lebih Banyak ({filteredItems.length - visibleCount} tersisa)
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
