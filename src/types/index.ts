export type ImportanceLevel = "critical" | "high" | "medium" | "low";

export type AgentRole =
  | "CFO"
  | "Customer"
  | "Operations Manager"
  | "Marketing Director"
  | "Engineer"
  | "Investor";

export interface EcosystemNode {
  id: string;
  name: string;
  icon: string;
  description: string;
  healthScore: number;
  importance: ImportanceLevel;
  metric: string;
  metricValue: string;
  connections: string[];
  position?: { x: number; y: number };
}

export interface EcosystemEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  strength: number;
}

export interface Ecosystem {
  id: string;
  name: string;
  description: string;
  nodes: EcosystemNode[];
  edges: EcosystemEdge[];
  confidence: number;
  dependencies: string[];
  createdAt: string;
}

export type Timeline = "immediate" | "1month" | "6months" | "1year";

export interface ImpactEffect {
  nodeId: string;
  nodeName: string;
  change: number;
  direction: "positive" | "negative" | "neutral";
  description: string;
  delay: number;
}

export interface SimulationResult {
  id: string;
  decision: string;
  timeline: Timeline;
  directImpact: ImpactEffect[];
  indirectImpact: ImpactEffect[];
  positiveEffects: string[];
  negativeEffects: string[];
  confidence: number;
  summary: string;
  rippleOrder: string[];
}

export interface AgentPerspective {
  role: AgentRole;
  nodeId: string;
  nodeName: string;
  perspective: string;
  sentiment: "positive" | "negative" | "neutral" | "caution";
}

export interface Scenario {
  id: string;
  name: string;
  decision: string;
  result: SimulationResult;
}

export interface ValueDriver {
  name: string;
  value: string;
  description: string;
  icon: string;
}

export interface BusinessValue {
  estimatedAnnualValue: string;
  drivers: ValueDriver[];
}

export interface DemoScenario {
  id: string;
  title: string;
  prompt: string;
  decision: string;
  ecosystemId: string;
}
