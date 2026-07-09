import type { Ecosystem, EcosystemNode } from "@/types";

export type RipplePhase = "idle" | "pulse" | "spread" | "update" | "complete";

export interface RippleState {
  phase: RipplePhase;
  activeNodes: Set<string>;
  pulsingNode: string | null;
  updatedHealth: Record<string, number>;
  progress: number;
}

export function createInitialRippleState(
  nodes: EcosystemNode[]
): RippleState {
  const updatedHealth: Record<string, number> = {};
  nodes.forEach((n) => {
    updatedHealth[n.id] = n.healthScore;
  });
  return {
    phase: "idle",
    activeNodes: new Set(),
    pulsingNode: null,
    updatedHealth,
    progress: 0,
  };
}

export function applyHealthChanges(
  currentHealth: Record<string, number>,
  changes: { nodeId: string; change: number }[]
): Record<string, number> {
  const updated = { ...currentHealth };
  changes.forEach(({ nodeId, change }) => {
    if (updated[nodeId] !== undefined) {
      updated[nodeId] = Math.max(0, Math.min(100, updated[nodeId] + change));
    }
  });
  return updated;
}

export function getRippleSteps(rippleOrder: string[]): {
  phase: RipplePhase;
  nodes: string[];
  duration: number;
}[] {
  if (rippleOrder.length === 0) return [];

  const primary = rippleOrder[0];
  const firstRing = rippleOrder.slice(1, Math.ceil(rippleOrder.length / 2));
  const secondRing = rippleOrder.slice(Math.ceil(rippleOrder.length / 2));

  return [
    { phase: "pulse", nodes: [primary], duration: 800 },
    { phase: "spread", nodes: firstRing, duration: 1200 },
    { phase: "spread", nodes: secondRing, duration: 1000 },
    { phase: "update", nodes: rippleOrder, duration: 1500 },
    { phase: "complete", nodes: [], duration: 500 },
  ];
}
