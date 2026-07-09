"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface EcosystemNodeData {
  label: string;
  icon: string;
  metric: string;
  metricValue: string;
  healthScore: number;
  importance: string;
  isActive?: boolean;
  isPulsing?: boolean;
  displayHealth?: number;
}

function EcosystemNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as EcosystemNodeData;
  const size =
    nodeData.importance === "critical"
      ? "w-44"
      : nodeData.importance === "high"
        ? "w-40"
        : "w-36";

  const health = nodeData.displayHealth ?? nodeData.healthScore;

  return (
    <>
      <Handle type="target" position={Position.Top} className="!bg-violet-500/50 !w-2 !h-2 !border-0" />
      <motion.div
        animate={
          nodeData.isPulsing
            ? { scale: [1, 1.15, 1], boxShadow: ["0 0 0 0 rgba(139,92,246,0.4)", "0 0 0 20px rgba(139,92,246,0)", "0 0 0 0 rgba(139,92,246,0)"] }
            : nodeData.isActive
              ? { scale: 1.05 }
              : { scale: 1 }
        }
        transition={{ duration: nodeData.isPulsing ? 0.8 : 0.3 }}
        className={cn(
          size,
          "rounded-2xl border backdrop-blur-xl p-4 transition-colors duration-300",
          nodeData.isActive || nodeData.isPulsing
            ? "border-violet-400/60 bg-violet-500/20 shadow-lg shadow-violet-500/30"
            : selected
              ? "border-violet-500/40 bg-white/10"
              : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]"
        )}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xl">{nodeData.icon}</span>
          <span className="font-semibold text-sm truncate">{nodeData.label}</span>
        </div>
        <div className="text-lg font-bold text-white/90 mb-1">{nodeData.metricValue}</div>
        <div className="text-xs text-white/40 mb-2">{nodeData.metric}</div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              className={cn(
                "h-full rounded-full",
                health >= 70 ? "bg-emerald-500" : health >= 50 ? "bg-amber-500" : "bg-red-500"
              )}
              initial={{ width: `${nodeData.healthScore}%` }}
              animate={{ width: `${health}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
          <span className="text-xs text-white/50">{Math.round(health)}%</span>
        </div>
      </motion.div>
      <Handle type="source" position={Position.Bottom} className="!bg-violet-500/50 !w-2 !h-2 !border-0" />
    </>
  );
}

export const EcosystemNode = memo(EcosystemNodeComponent);
