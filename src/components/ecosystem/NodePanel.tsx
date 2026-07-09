"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { AgentPerspectives } from "@/components/agents/AgentPerspectives";
import type { Ecosystem, EcosystemNode, AgentPerspective } from "@/types";

interface NodePanelProps {
  node: EcosystemNode | null;
  ecosystem: Ecosystem;
  decision: string;
  perspectives: AgentPerspective[];
  onClose: () => void;
  loadingAgents?: boolean;
}

export function NodePanel({
  node,
  ecosystem,
  decision,
  perspectives,
  onClose,
  loadingAgents,
}: NodePanelProps) {
  return (
    <AnimatePresence>
      {node && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 bottom-0 w-full max-w-md z-50 border-l border-white/10 bg-[#0a0a0f]/95 backdrop-blur-xl overflow-y-auto"
        >
          <div className="p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{node.icon}</span>
                <div>
                  <h2 className="text-xl font-bold">{node.name}</h2>
                  <p className="text-white/50 text-sm capitalize">{node.importance} importance</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-white/60" />
              </button>
            </div>

            <p className="text-white/60 mb-6">{node.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <GlassCard className="p-4">
                <p className="text-white/40 text-xs mb-1">{node.metric}</p>
                <p className="text-2xl font-bold">{node.metricValue}</p>
              </GlassCard>
              <GlassCard className="p-4">
                <p className="text-white/40 text-xs mb-1">Health Score</p>
                <p className="text-2xl font-bold text-emerald-400">{node.healthScore}%</p>
              </GlassCard>
            </div>

            <div className="mb-6">
              <h3 className="text-sm font-medium text-white/40 uppercase tracking-wider mb-3">
                Connections
              </h3>
              <div className="flex flex-wrap gap-2">
                {node.connections.map((connId) => {
                  const conn = ecosystem.nodes.find((n) => n.id === connId);
                  return conn ? (
                    <span
                      key={connId}
                      className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm"
                    >
                      {conn.icon} {conn.name}
                    </span>
                  ) : null;
                })}
              </div>
            </div>

            <AgentPerspectives perspectives={perspectives} loading={loadingAgents} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
