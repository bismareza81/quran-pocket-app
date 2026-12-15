"use client";

import React, { useState } from "react";
import { BookOpenCheck } from "lucide-react";
import { TAJWID_RULE_LIST, TajwidCategory, TajwidRuleId } from "@/lib/tajwid";
import TajwidText from "./TajwidText";

const CATEGORIES: ("Semua" | TajwidCategory)[] = [
  "Semua",
  "Nun Sukun & Tanwin",
  "Mim Sukun",
  "Ghunnah",
  "Qalqalah",
  "Hukum Mad",
];

interface TajwidGuideSectionProps {
  compact?: boolean;
  highlightedRule?: TajwidRuleId | null;
}

export default function TajwidGuideSection({
  compact = false,
  highlightedRule = null,
}: TajwidGuideSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<"Semua" | TajwidCategory>("Semua");

  const filteredRules =
    selectedCategory === "Semua"
      ? TAJWID_RULE_LIST
      : TAJWID_RULE_LIST.filter((r) => r.category === selectedCategory);

  return (
    <section className={compact ? "space-y-6" : "max-w-6xl mx-auto px-6 py-10 space-y-8"}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DEC9] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E] mb-2">
            Ilmu Tajwid Praktis
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1C1917] text-balance">
            Panduan Hukum Bacaan Tajwid
          </h2>
          <p className="text-sm text-[#57534E] mt-2 max-w-2xl leading-relaxed">
            Kenali huruf, durasi harakat, dan cara membaca setiap hukum tajwid yang ditandai langsung di dalam Mushaf Al-Qur&apos;an.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#57534E]">
          <BookOpenCheck size={16} className="text-[#14532D]" />
          <span className="tabular-nums">{TAJWID_RULE_LIST.length} Hukum Bacaan Utama</span>
        </div>
      </div>

      {/* Category Filter Segmented Controls */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? "bg-[#14532D] text-[#FAF7F0]"
                  : "bg-[#F3EDE0] text-[#44403C] hover:bg-[#EAE1CE]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Rules Grid */}
      <div className={`grid grid-cols-1 ${compact ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"} gap-5`}>
        {filteredRules.map((rule) => {
          const isHighlighted = highlightedRule === rule.id;
          return (
            <article
              key={rule.id}
              className={`bg-[#FCF9F2] rounded-2xl p-6 border transition-all flex flex-col justify-between gap-4 ${
                isHighlighted
                  ? "border-[#14532D] ring-2 ring-[#14532D]/15"
                  : "border-[#E5DEC9] hover:border-[#C9A96E]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#78716C]">
                    {rule.category} · {rule.duration}
                  </span>
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: rule.colorHex }}
                    aria-hidden="true"
                  />
                </div>

                <h3
                  className="font-display text-2xl font-semibold leading-snug"
                  style={{ color: rule.colorHex }}
                >
                  {rule.name}
                </h3>

                <div className="py-2.5 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#E7DEC8] flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#57534E]">Huruf:</span>
                  <span className="mushaf-font text-xl text-[#1C1917] leading-none">
                    {rule.letters}
                  </span>
                </div>

                <p className="text-sm text-[#44403C] leading-relaxed">
                  {rule.description}
                </p>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  <strong className="text-[#1C1917]">Cara baca:</strong> {rule.howToRead}
                </p>
              </div>

              <div className="pt-4 border-t border-[#EAE2CF] space-y-1.5">
                <div className="mushaf-font text-2xl text-right leading-loose text-[#1C1917]">
                  <TajwidText text={rule.exampleArab} enabled={true} focusedRule={rule.id} />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#78716C]">
                  <span className="italic">{rule.exampleLatin}</span>
                  <span className="shrink-0">{rule.exampleSource}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
