"use client";

import { cn } from "@/lib/cn";
import type { Timeline } from "@/types";

const TIMELINES: { value: Timeline; label: string }[] = [
  { value: "immediate", label: "Immediate" },
  { value: "1month", label: "1 Month" },
  { value: "6months", label: "6 Months" },
  { value: "1year", label: "1 Year" },
];

interface TimelineControlsProps {
  selected: Timeline;
  onChange: (timeline: Timeline) => void;
}

export function TimelineControls({ selected, onChange }: TimelineControlsProps) {
  return (
    <div>
      <p className="text-white/40 text-xs mb-2 uppercase tracking-wider">Timeline</p>
      <div className="flex gap-2">
        {TIMELINES.map((t) => (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              selected === t.value
                ? "bg-violet-600 text-white shadow-lg shadow-violet-500/25"
                : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
