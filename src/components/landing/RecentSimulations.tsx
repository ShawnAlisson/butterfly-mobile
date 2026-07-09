"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Database, Radio, Zap } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import type { SavedSimulation } from "@/lib/supabase-service";

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function RecentSimulations() {
  const [simulations, setSimulations] = useState<SavedSimulation[]>([]);
  const [stats, setStats] = useState({ totalSimulations: 0, totalEcosystems: 0 });
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/simulations")
      .then((res) => res.json())
      .then((data) => {
        setSimulations(data.simulations || []);
        setStats(data.stats || { totalSimulations: 0, totalEcosystems: 0 });
        setConfigured(data.configured);
      })
      .catch(() => setConfigured(false))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm mb-4">
            <Database className="w-4 h-4" />
            Powered by Supabase
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Live ripple feed</h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            Every simulation is persisted to Supabase — watch decisions ripple across the hackathon in real time.
          </p>
        </motion.div>

        {configured && stats.totalSimulations > 0 && (
          <div className="flex justify-center gap-6 mb-10">
            <GlassCard className="px-6 py-3 text-center">
              <p className="text-2xl font-bold text-violet-400">{stats.totalSimulations}</p>
              <p className="text-xs text-white/40">Simulations run</p>
            </GlassCard>
            <GlassCard className="px-6 py-3 text-center">
              <p className="text-2xl font-bold text-indigo-400">{stats.totalEcosystems}</p>
              <p className="text-xs text-white/40">Ecosystems mapped</p>
            </GlassCard>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !configured ? (
          <GlassCard className="p-8 text-center max-w-xl mx-auto">
            <Radio className="w-8 h-8 text-white/30 mx-auto mb-4" />
            <p className="text-white/60 mb-2">Supabase not configured yet</p>
            <p className="text-white/40 text-sm">
              Add your Supabase credentials to enable the live ripple feed. Simulations will appear here as users run them.
            </p>
          </GlassCard>
        ) : simulations.length === 0 ? (
          <GlassCard className="p-8 text-center max-w-xl mx-auto">
            <Zap className="w-8 h-8 text-violet-400 mx-auto mb-4" />
            <p className="text-white/60">No ripples yet — be the first to run a simulation!</p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {simulations.map((sim, i) => (
              <motion.div
                key={sim.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <GlassCard hover className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-violet-300">{sim.ecosystem_name}</p>
                      <p className="text-sm text-white/70 mt-1">{sim.decision}</p>
                    </div>
                    <span className="text-xs text-white/30 whitespace-nowrap ml-4">
                      {timeAgo(sim.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-white/40">
                    {sim.top_impact && (
                      <span className="text-emerald-400/80">{sim.top_impact}</span>
                    )}
                    <span>{Math.round((sim.confidence ?? 0) * 100)}% confidence</span>
                    <span className="capitalize">{sim.timeline.replace("months", " mo")}</span>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
