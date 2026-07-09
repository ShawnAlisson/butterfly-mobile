"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import type { AgentPerspective } from "@/types";
import { Loader2 } from "lucide-react";

const SENTIMENT_COLORS = {
  positive: "border-emerald-500/30 bg-emerald-500/10",
  negative: "border-red-500/30 bg-red-500/10",
  neutral: "border-white/10 bg-white/5",
  caution: "border-amber-500/30 bg-amber-500/10",
};

const ROLE_ICONS: Record<string, string> = {
  CFO: "💼",
  Customer: "👤",
  "Operations Manager": "⚙️",
  "Marketing Director": "📣",
  Engineer: "⚡",
  Investor: "💎",
};

interface AgentPerspectivesProps {
  perspectives: AgentPerspective[];
  loading?: boolean;
}

export function AgentPerspectives({ perspectives, loading }: AgentPerspectivesProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-white/40 uppercase tracking-wider mb-4">
        AI Department Agents
      </h3>
      <div className="space-y-3">
        {perspectives.map((agent, i) => (
          <motion.div
            key={`${agent.role}-${i}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <GlassCard className={`p-4 ${SENTIMENT_COLORS[agent.sentiment]}`}>
              <div className="flex items-center gap-2 mb-2">
                <span>{ROLE_ICONS[agent.role] || "🤖"}</span>
                <span className="font-semibold text-sm">{agent.role}</span>
              </div>
              <p className="text-sm text-white/70 leading-relaxed">{agent.perspective}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
