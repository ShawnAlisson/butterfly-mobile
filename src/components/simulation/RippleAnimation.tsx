"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getRippleSteps, applyHealthChanges } from "@/lib/ripple-engine";
import type { SimulationResult, EcosystemNode } from "@/types";

interface RippleAnimationProps {
  result: SimulationResult;
  nodes: EcosystemNode[];
  onComplete: (healthOverrides: Record<string, number>) => void;
  onPhaseChange?: (activeNodes: Set<string>, pulsingNode: string | null) => void;
}

export function RippleAnimation({
  result,
  nodes,
  onComplete,
  onPhaseChange,
}: RippleAnimationProps) {
  const [phase, setPhase] = useState<string>("starting");
  const [stepIndex, setStepIndex] = useState(0);

  const steps = getRippleSteps(result.rippleOrder);

  const runAnimation = useCallback(async () => {
    const healthMap: Record<string, number> = {};
    nodes.forEach((n) => {
      healthMap[n.id] = n.healthScore;
    });

    const changes = [...result.directImpact, ...result.indirectImpact].map((imp) => ({
      nodeId: imp.nodeId,
      change: imp.change * 0.3,
    }));

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      setStepIndex(i);
      setPhase(step.phase);

      const activeSet = new Set(step.nodes);
      const pulsing = step.phase === "pulse" ? step.nodes[0] : null;
      onPhaseChange?.(activeSet, pulsing);

      await new Promise((resolve) => setTimeout(resolve, step.duration));

      if (step.phase === "update") {
        const updated = applyHealthChanges(healthMap, changes);
        Object.assign(healthMap, updated);
      }
    }

    const finalHealth = applyHealthChanges(
      Object.fromEntries(nodes.map((n) => [n.id, n.healthScore])),
      changes
    );

    onPhaseChange?.(new Set(result.rippleOrder), null);
    onComplete(finalHealth);
    setPhase("complete");
  }, [steps, nodes, result, onComplete, onPhaseChange]);

  useEffect(() => {
    runAnimation();
  }, [runAnimation]);

  const phaseLabels: Record<string, string> = {
    starting: "Analysing decision...",
    pulse: "Primary impact detected",
    spread: "Ripple spreading through ecosystem",
    update: "Metrics updating",
    complete: "Simulation complete",
  };

  return (
    <AnimatePresence>
      {phase !== "complete" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="px-8 py-4 rounded-2xl bg-[#0a0a0f]/90 border border-violet-500/30 shadow-2xl shadow-violet-500/20"
          >
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full"
              />
              <div>
                <p className="font-medium text-violet-300">
                  {phaseLabels[phase] || "Simulating..."}
                </p>
                <p className="text-xs text-white/40">
                  Step {stepIndex + 1} of {steps.length}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
