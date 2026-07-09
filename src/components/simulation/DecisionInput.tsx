"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { TimelineControls } from "./TimelineControls";
import type { Timeline } from "@/types";

interface DecisionInputProps {
  onSimulate: (decision: string, timeline: Timeline) => void;
  loading: boolean;
  defaultDecision?: string;
  suggestions?: string[];
}

const DEFAULT_SUGGESTIONS = [
  "Increase prices by 15%",
  "Reduce staff by 10%",
  "Launch in Europe",
  "Increase marketing budget by 50%",
  "Introduce AI features",
];

export function DecisionInput({
  onSimulate,
  loading,
  defaultDecision = "",
  suggestions = DEFAULT_SUGGESTIONS,
}: DecisionInputProps) {
  const [decision, setDecision] = useState(defaultDecision);
  const [timeline, setTimeline] = useState<Timeline>("6months");

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-5 h-5 text-violet-400" />
        <h3 className="text-lg font-semibold">What would you like to change?</h3>
      </div>

      <input
        type="text"
        value={decision}
        onChange={(e) => setDecision(e.target.value)}
        placeholder="e.g. Increase prices by 15%"
        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500/50 transition-colors mb-4"
        disabled={loading}
        onKeyDown={(e) => {
          if (e.key === "Enter" && decision.trim()) {
            onSimulate(decision, timeline);
          }
        }}
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => setDecision(s)}
            className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      <TimelineControls selected={timeline} onChange={setTimeline} />

      <div className="mt-4 flex justify-end">
        <Button
          onClick={() => onSimulate(decision, timeline)}
          disabled={!decision.trim() || loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Simulating...
            </>
          ) : (
            "Run Simulation"
          )}
        </Button>
      </div>
    </GlassCard>
  );
}
