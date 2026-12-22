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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5DEC9] dark:border-[#2C332D] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C6A2E] dark:text-[#E6C78B] mb-2">
            Ilmu Tajwid Praktis
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1C1917] dark:text-[#EFE9DA] text-balance">
            Panduan Hukum Bacaan Tajwid
          </h2>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E] mt-2 max-w-2xl leading-relaxed">
            Kenali huruf, durasi harakat, dan cara membaca setiap hukum tajwid yang ditandai langsung di dalam Mushaf Al-Qur&apos;an.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
          <BookOpenCheck size={16} className="text-[#14532D] dark:text-[#34D399]" />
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
                  : "bg-[#F3EDE0] dark:bg-[#232924] text-[#44403C] dark:text-[#D6D0C4] hover:bg-[#EAE1CE] dark:hover:bg-[#2C342E]"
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
              className={`bg-[#FCF9F2] dark:bg-[#181C19] rounded-2xl p-6 border transition-all flex flex-col justify-between gap-4 ${
                isHighlighted
                  ? "border-[#14532D] dark:border-[#34D399] ring-2 ring-[#14532D]/15"
                  : "border-[#E5DEC9] dark:border-[#2C332D] hover:border-[#C9A96E] dark:hover:border-[#8F723B]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#78716C] dark:text-[#A8A29E]">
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

                <div className="py-2.5 px-3.5 rounded-xl bg-[#F5EFE2] dark:bg-[#202621] border border-[#E7DEC8] dark:border-[#2E362F] flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">Huruf:</span>
                  <span className="mushaf-font text-xl text-[#1C1917] dark:text-[#EFE9DA] leading-none">
                    {rule.letters}
                  </span>
                </div>

                <p className="text-sm text-[#44403C] dark:text-[#D6D0C4] leading-relaxed">
                  {rule.description}
                </p>
                <p className="text-xs text-[#57534E] dark:text-[#A8A29E] leading-relaxed">
                  <strong className="text-[#1C1917] dark:text-[#EFE9DA]">Cara baca:</strong> {rule.howToRead}
                </p>
              </div>

              <div className="pt-4 border-t border-[#EAE2CF] dark:border-[#2C332D] space-y-1.5">
                <div className="mushaf-font text-2xl text-right leading-loose text-[#1C1917] dark:text-[#EFE9DA]">
                  <TajwidText text={rule.exampleArab} enabled={true} focusedRule={rule.id} />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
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
