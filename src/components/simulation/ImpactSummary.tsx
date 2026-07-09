"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, CheckCircle } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import type { SimulationResult } from "@/types";

interface ImpactSummaryProps {
  result: SimulationResult;
}

export function ImpactSummary({ result }: ImpactSummaryProps) {
  const allImpacts = [...result.directImpact, ...result.indirectImpact];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <GlassCard glow className="p-6">
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <h3 className="text-lg font-semibold">Impact Summary</h3>
          <span className="ml-auto text-sm text-white/40">
            {Math.round(result.confidence * 100)}% confidence
          </span>
        </div>

        <p className="text-white/50 text-sm mb-6">{result.summary}</p>

        <div className="mb-6">
          <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Decision</p>
          <p className="text-violet-300 font-medium">{result.decision}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {allImpacts.map((impact, i) => (
            <motion.div
              key={`${impact.nodeId}-${i}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 * i }}
              className="p-4 rounded-xl bg-white/[0.03] border border-white/5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm">{impact.nodeName}</span>
                {impact.direction === "positive" ? (
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                ) : impact.direction === "negative" ? (
                  <TrendingDown className="w-4 h-4 text-red-400" />
                ) : (
                  <Minus className="w-4 h-4 text-white/40" />
                )}
              </div>
              <p
                className={`text-2xl font-bold ${
                  impact.change > 0
                    ? "text-emerald-400"
                    : impact.change < 0
                      ? "text-red-400"
                      : "text-white/60"
                }`}
              >
                {impact.change > 0 ? "+" : ""}
                {impact.change}%
              </p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-emerald-400/60 uppercase tracking-wider mb-2">
              Positive Effects
            </p>
            <ul className="space-y-1">
              {result.positiveEffects.map((e, i) => (
                <li key={i} className="text-sm text-white/60 flex items-start gap-2">
                  <span className="text-emerald-400 mt-0.5">+</span>
                  {e}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs text-red-400/60 uppercase tracking-wider mb-2">
              Negative Effects
            </p>
            <ul className="space-y-1">
              {result.negativeEffects.map((e, i) => (
                <li key={i} className="text-sm text-white/60 flex items-start gap-2">
                  <span className="text-red-400 mt-0.5">−</span>
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
