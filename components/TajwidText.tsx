"use client";

import React, { useMemo } from "react";
import { parseTajwidSegments, TAJWID_RULES, TajwidRuleId } from "@/lib/tajwid";

interface TajwidTextProps {
  text: string;
  enabled: boolean;
  darkMode?: boolean;
  focusedRule?: TajwidRuleId | null;
  onSelectRule?: (ruleId: TajwidRuleId) => void;
  className?: string;
}

export default function TajwidText({
  text,
  enabled,
  darkMode = false,
  focusedRule = null,
  onSelectRule,
  className = "",
}: TajwidTextProps) {
  const segments = useMemo(() => {
    if (!enabled) return null;
    return parseTajwidSegments(text);
  }, [text, enabled]);

  if (!enabled || !segments) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (!seg.rule) {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }
        const isDimmedByFocus = focusedRule !== null && focusedRule !== seg.rule;
        if (isDimmedByFocus) {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }
        const info = TAJWID_RULES[seg.rule];
        const color = darkMode ? info.darkColorHex : info.colorHex;
        const bgTint = darkMode ? info.darkBgTint : info.bgTint;

        return (
          <span
            key={idx}
            role={onSelectRule ? "button" : undefined}
            tabIndex={onSelectRule ? 0 : undefined}
            title={`${info.name} (${info.duration}) — Klik untuk panduan`}
            onClick={(e) => {
              if (!onSelectRule) return;
              e.stopPropagation();
              onSelectRule(seg.rule!);
            }}
            onKeyDown={(e) => {
              if (!onSelectRule) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onSelectRule(seg.rule!);
              }
            }}
            style={{
              color,
              backgroundColor: focusedRule === seg.rule ? bgTint : "transparent",
            }}
            className={
              onSelectRule
                ? "tajwid-span focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                : ""
            }
          >
            {seg.text}
          </span>
        );
      })}
    </span>
  );
}
