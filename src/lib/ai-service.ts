import type {
  Ecosystem,
  EcosystemNode,
  EcosystemEdge,
  SimulationResult,
  ImpactEffect,
  AgentPerspective,
  Timeline,
  AgentRole,
} from "@/types";
import { PREBUILT_ECOSYSTEMS } from "./mock-data";
import { isOpenRouterConfigured, openRouterJSON } from "./openrouter";

export function isPrebuiltEcosystem(ecosystemId: string): boolean {
  return ecosystemId in PREBUILT_ECOSYSTEMS;
}

const ECOSYSTEM_TEMPLATES: Record<string, Partial<Ecosystem>> = {
  saas: PREBUILT_ECOSYSTEMS["saas-company"],
  coffee: PREBUILT_ECOSYSTEMS["coffee-shop"],
  airline: PREBUILT_ECOSYSTEMS["airline"],
  city: PREBUILT_ECOSYSTEMS["city"],
  government: PREBUILT_ECOSYSTEMS["city"],
};

function detectTemplate(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes("saas") || lower.includes("subscription") || lower.includes("enterprise"))
    return "saas";
  if (lower.includes("coffee") || lower.includes("cafe") || lower.includes("restaurant"))
    return "coffee";
  if (lower.includes("airline") || lower.includes("aircraft") || lower.includes("flight"))
    return "airline";
  if (lower.includes("city") || lower.includes("government") || lower.includes("tax") || lower.includes("public"))
    return "city";
  return "saas";
}

function generatePositions(nodes: EcosystemNode[]): EcosystemNode[] {
  const count = nodes.length;
  const radius = 280;
  const centerX = 400;
  const centerY = 300;

  return nodes.map((node, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    const importanceOffset =
      node.importance === "critical" ? 0 : node.importance === "high" ? 20 : 40;
    const r = radius - importanceOffset;
    return {
      ...node,
      position: {
        x: centerX + r * Math.cos(angle),
        y: centerY + r * Math.sin(angle),
      },
    };
  });
}

function customizeEcosystem(base: Ecosystem, prompt: string): Ecosystem {
  const words = prompt.split(" ").slice(0, 5).join(" ");
  return {
    ...base,
    id: `custom-${Date.now()}`,
    description: `${base.description} Customised from: "${words}..."`,
    nodes: generatePositions(base.nodes.map((n) => ({ ...n }))),
    createdAt: new Date().toISOString(),
  };
}

export async function generateEcosystem(
  prompt: string
): Promise<{ ecosystem: Ecosystem; source: "openrouter" | "mock" }> {
  if (isOpenRouterConfigured()) {
    try {
      const parsed = await openRouterJSON<{
        name: string;
        description: string;
        confidence: number;
        dependencies: string[];
        nodes: EcosystemNode[];
        edges: EcosystemEdge[];
      }>([
        {
          role: "system",
          content: `You are an ecosystem modelling AI for Butterfly AI, a decision impact simulator. Return JSON with: name, description, confidence (0-1), dependencies (string array), nodes (array with id, name, icon emoji, description, healthScore 0-100, importance as critical|high|medium|low, metric, metricValue, connections string array of node ids), edges (array with id, source, target, strength 0-1). Create 8-12 interconnected nodes representing a realistic organisational ecosystem.`,
        },
        { role: "user", content: prompt },
      ]);

      if (parsed?.nodes?.length) {
        return {
          source: "openrouter",
          ecosystem: {
            id: `ai-${Date.now()}`,
            name: parsed.name,
            description: parsed.description,
            confidence: parsed.confidence ?? 0.85,
            dependencies: parsed.dependencies ?? [],
            nodes: generatePositions(parsed.nodes),
            edges: parsed.edges ?? [],
            createdAt: new Date().toISOString(),
          },
        };
      }

      console.warn("OpenRouter returned empty ecosystem, falling back to mock");
    } catch (error) {
      console.warn("OpenRouter ecosystem generation failed, falling back to mock:", error);
    }
  }

  const templateKey = detectTemplate(prompt);
  const base = PREBUILT_ECOSYSTEMS[templateKey] || PREBUILT_ECOSYSTEMS["saas-company"];
  return { ecosystem: customizeEcosystem(base, prompt), source: "mock" };
}

function findPrimaryNode(ecosystem: Ecosystem, decision: string): string {
  const lower = decision.toLowerCase();
  const keywords: Record<string, string[]> = {
    price: ["pricing", "revenue", "customers"],
    staff: ["staff", "operations", "engineering"],
    marketing: ["marketing", "sales"],
    fuel: ["fuel"],
    tax: ["tax-revenue", "housing"],
    ai: ["product", "engineering"],
    launch: ["product", "marketing"],
    europe: ["routes", "customers", "marketing"],
  };

  for (const [key, nodeIds] of Object.entries(keywords)) {
    if (lower.includes(key)) {
      const match = ecosystem.nodes.find((n) =>
        nodeIds.some((id) => n.id === id || n.name.toLowerCase().includes(id))
      );
      if (match) return match.id;
    }
  }

  return ecosystem.nodes.find((n) => n.importance === "critical")?.id || ecosystem.nodes[0].id;
}

function getConnectedNodes(
  ecosystem: Ecosystem,
  startNodeId: string
): string[] {
  const visited = new Set<string>();
  const queue = [startNodeId];
  const order: string[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    order.push(current);

    for (const edge of ecosystem.edges) {
      const neighbor =
        edge.source === current
          ? edge.target
          : edge.target === current
            ? edge.source
            : null;
      if (neighbor && !visited.has(neighbor)) {
        queue.push(neighbor);
      }
    }
  }

  return order;
}

function timelineMultiplier(timeline: Timeline): number {
  switch (timeline) {
    case "immediate":
      return 0.4;
    case "1month":
      return 0.7;
    case "6months":
      return 1.0;
    case "1year":
      return 1.3;
  }
}

function generateImpacts(
  ecosystem: Ecosystem,
  decision: string,
  primaryNodeId: string,
  rippleOrder: string[],
  timeline: Timeline
): { direct: ImpactEffect[]; indirect: ImpactEffect[]; positive: string[]; negative: string[] } {
  const mult = timelineMultiplier(timeline);
  const lower = decision.toLowerCase();

  const impactPatterns: Record<string, { nodeMatch: string; change: number; desc: string }[]> = {
    price: [
      { nodeMatch: "revenue", change: 12, desc: "Higher unit prices increase revenue per transaction" },
      { nodeMatch: "customer", change: -5, desc: "Price-sensitive customers may reduce frequency" },
      { nodeMatch: "pricing", change: 15, desc: "Direct price adjustment implemented" },
      { nodeMatch: "brand", change: -3, desc: "Brand perception may shift with price increase" },
      { nodeMatch: "competition", change: -8, desc: "Competitive position weakens at higher price point" },
      { nodeMatch: "support", change: 18, desc: "Increased inquiries about pricing changes" },
    ],
    ai: [
      { nodeMatch: "product", change: 25, desc: "AI features significantly enhance product value" },
      { nodeMatch: "engineering", change: -8, desc: "Increased development workload during launch" },
      { nodeMatch: "revenue", change: 18, desc: "Premium AI tier drives upsell revenue" },
      { nodeMatch: "customer", change: 12, desc: "Improved retention from innovative features" },
      { nodeMatch: "marketing", change: 15, desc: "Strong AI narrative boosts campaign performance" },
      { nodeMatch: "investor", change: 20, desc: "AI positioning increases investor confidence" },
    ],
    fuel: [
      { nodeMatch: "fuel", change: 40, desc: "External fuel cost shock hits operations" },
      { nodeMatch: "revenue", change: -12, desc: "Margin compression from rising costs" },
      { nodeMatch: "pricing", change: 15, desc: "Ticket prices adjusted to offset fuel costs" },
      { nodeMatch: "passenger", change: -8, desc: "Higher fares reduce passenger demand" },
      { nodeMatch: "operations", change: -15, desc: "Operational efficiency strained by cost pressures" },
      { nodeMatch: "brand", change: -5, desc: "Service cuts may impact brand perception" },
    ],
    tax: [
      { nodeMatch: "tax", change: 8, desc: "Property tax rate increase implemented" },
      { nodeMatch: "revenue", change: 6, desc: "Increased municipal tax revenue" },
      { nodeMatch: "resident", change: -6, desc: "Homeowner dissatisfaction with higher taxes" },
      { nodeMatch: "housing", change: -4, desc: "Property values may soften slightly" },
      { nodeMatch: "business", change: -3, desc: "Commercial property owners face higher costs" },
      { nodeMatch: "service", change: 5, desc: "Additional revenue enables service improvements" },
    ],
    staff: [
      { nodeMatch: "staff", change: -10, desc: "Workforce reduction implemented" },
      { nodeMatch: "operations", change: -8, desc: "Reduced capacity affects operations" },
      { nodeMatch: "revenue", change: -5, desc: "Short-term cost savings but revenue risk" },
      { nodeMatch: "customer", change: -7, desc: "Service quality may decline" },
      { nodeMatch: "product", change: -6, desc: "Reduced engineering capacity slows development" },
    ],
    marketing: [
      { nodeMatch: "marketing", change: 50, desc: "Marketing budget significantly increased" },
      { nodeMatch: "sales", change: 15, desc: "More leads generated from increased spend" },
      { nodeMatch: "revenue", change: 8, desc: "Revenue uplift from improved pipeline" },
      { nodeMatch: "customer", change: 10, desc: "Brand awareness drives new customer acquisition" },
    ],
    europe: [
      { nodeMatch: "marketing", change: 20, desc: "European market launch campaigns" },
      { nodeMatch: "sales", change: 15, desc: "New sales team for European expansion" },
      { nodeMatch: "revenue", change: 22, desc: "New market revenue opportunity" },
      { nodeMatch: "operations", change: -10, desc: "Complexity of multi-region operations" },
      { nodeMatch: "customer", change: 18, desc: "Access to European customer base" },
    ],
  };

  let patterns = impactPatterns.price;
  if (lower.includes("ai") || lower.includes("feature")) patterns = impactPatterns.ai;
  else if (lower.includes("fuel")) patterns = impactPatterns.fuel;
  else if (lower.includes("tax")) patterns = impactPatterns.tax;
  else if (lower.includes("staff") || lower.includes("reduce")) patterns = impactPatterns.staff;
  else if (lower.includes("marketing")) patterns = impactPatterns.marketing;
  else if (lower.includes("europe") || lower.includes("launch")) patterns = impactPatterns.europe;

  const direct: ImpactEffect[] = [];
  const indirect: ImpactEffect[] = [];

  patterns.forEach((pattern, i) => {
    const node = ecosystem.nodes.find((n) =>
      n.id.includes(pattern.nodeMatch) || n.name.toLowerCase().includes(pattern.nodeMatch)
    );
    if (!node) return;

    const adjustedChange = Math.round(pattern.change * mult * 10) / 10;
    const effect: ImpactEffect = {
      nodeId: node.id,
      nodeName: node.name,
      change: adjustedChange,
      direction: adjustedChange > 0 ? "positive" : adjustedChange < 0 ? "negative" : "neutral",
      description: pattern.desc,
      delay: rippleOrder.indexOf(node.id) >= 0 ? rippleOrder.indexOf(node.id) : i,
    };

    if (node.id === primaryNodeId || i < 2) {
      direct.push(effect);
    } else {
      indirect.push(effect);
    }
  });

  const positive = [...direct, ...indirect]
    .filter((e) => e.direction === "positive")
    .map((e) => `${e.nodeName}: ${e.change > 0 ? "+" : ""}${e.change}% — ${e.description}`);

  const negative = [...direct, ...indirect]
    .filter((e) => e.direction === "negative")
    .map((e) => `${e.nodeName}: ${e.change}% — ${e.description}`);

  return { direct, indirect, positive, negative };
}

export async function simulateDecision(
  ecosystem: Ecosystem,
  decision: string,
  timeline: Timeline = "6months"
): Promise<SimulationResult> {
  const primaryNodeId = findPrimaryNode(ecosystem, decision);
  const rippleOrder = getConnectedNodes(ecosystem, primaryNodeId);
  const useOpenRouter = isOpenRouterConfigured() && !isPrebuiltEcosystem(ecosystem.id);

  if (useOpenRouter) {
    try {
      const nodeSummary = ecosystem.nodes
        .map((n) => `${n.name} (${n.metric}: ${n.metricValue}, health: ${n.healthScore}%)`)
        .join(", ");

      const parsed = await openRouterJSON<{
        summary: string;
        confidence: number;
        directImpact: ImpactEffect[];
        indirectImpact: ImpactEffect[];
        positiveEffects: string[];
        negativeEffects: string[];
      }>([
        {
          role: "system",
          content: `You are Butterfly AI's decision impact simulator. Analyse how a decision ripples through an organisational ecosystem over time. Return JSON with: summary (2 sentences), confidence (0-1), directImpact and indirectImpact (arrays with nodeId, nodeName, change as percentage number, direction as positive|negative|neutral, description, delay as step number 0-5), positiveEffects and negativeEffects (string arrays). Be realistic with interconnected impacts.`,
        },
        {
          role: "user",
          content: `Ecosystem: ${ecosystem.name}\nNodes: ${nodeSummary}\nDecision: ${decision}\nTimeline: ${timeline}\nPrimary affected node: ${primaryNodeId}\nRipple order: ${rippleOrder.join(" → ")}`,
        },
      ], { timeoutMs: 8_000 });

      if (parsed?.directImpact?.length) {
        return {
          id: `sim-${Date.now()}`,
          decision,
          timeline,
          directImpact: parsed.directImpact,
          indirectImpact: parsed.indirectImpact ?? [],
          positiveEffects: parsed.positiveEffects ?? [],
          negativeEffects: parsed.negativeEffects ?? [],
          confidence: parsed.confidence ?? 0.82,
          summary: parsed.summary,
          rippleOrder,
        };
      }
    } catch {
      // Fall through to rule-based simulation
    }
  }

  const { direct, indirect, positive, negative } = generateImpacts(
    ecosystem,
    decision,
    primaryNodeId,
    rippleOrder,
    timeline
  );

  const summaries: Record<string, string> = {
    price: `A ${decision} creates an immediate revenue uplift but introduces customer retention risk. The ripple effect spreads through pricing, brand perception, and competitive positioning over ${timeline === "immediate" ? "days" : timeline === "1month" ? "weeks" : "months"}.`,
    ai: `Launching AI features triggers a product-led growth wave. Engineering strain is temporary, but revenue and investor confidence show strong positive trajectories.`,
    fuel: `A fuel cost shock compresses margins and forces pricing adjustments. Passenger demand softens as fares rise, creating a challenging operational environment.`,
    tax: `Tax increases generate municipal revenue but create resident pushback. Housing market effects emerge gradually as affordability concerns grow.`,
  };

  let summaryKey = "price";
  const lower = decision.toLowerCase();
  if (lower.includes("ai")) summaryKey = "ai";
  else if (lower.includes("fuel")) summaryKey = "fuel";
  else if (lower.includes("tax")) summaryKey = "tax";

  return {
    id: `sim-${Date.now()}`,
    decision,
    timeline,
    directImpact: direct,
    indirectImpact: indirect,
    positiveEffects: positive,
    negativeEffects: negative,
    confidence: 0.78 + Math.random() * 0.15,
    summary: summaries[summaryKey],
    rippleOrder,
  };
}

const AGENT_TEMPLATES: Record<AgentRole, (nodeName: string, decision: string) => string> = {
  CFO: (node, decision) =>
    `${node} metrics will shift materially. Revenue improves initially, but downstream cost implications require monitoring. Decision: "${decision}"`,
  Customer: (node, decision) =>
    `From a ${node} perspective, this change affects our daily experience. Price-sensitive segments may reconsider their relationship with the organisation.`,
  "Operations Manager": (node, decision) =>
    `Operational capacity around ${node} will need adjustment. Teams should prepare for workflow changes within 30-60 days.`,
  "Marketing Director": (node, decision) =>
    `We'll need targeted campaigns to communicate the value shift around ${node}. Messaging strategy is critical to manage perception.`,
  Engineer: (node, decision) =>
    `Technical systems supporting ${node} may require updates. Engineering capacity should be allocated for integration work.`,
  Investor: (node, decision) =>
    `${node} performance directly affects valuation metrics. This decision signals strategic direction that the market will price in within quarters.`,
};

const NODE_AGENT_MAP: Record<string, AgentRole[]> = {
  revenue: ["CFO", "Investor"],
  customers: ["Customer", "Marketing Director"],
  pricing: ["CFO", "Customer"],
  product: ["Engineer", "Marketing Director"],
  engineering: ["Engineer", "Operations Manager"],
  marketing: ["Marketing Director", "CFO"],
  sales: ["CFO", "Marketing Director"],
  support: ["Customer", "Operations Manager"],
  operations: ["Operations Manager", "CFO"],
  investors: ["Investor", "CFO"],
  fuel: ["CFO", "Operations Manager"],
  passengers: ["Customer", "Marketing Director"],
  residents: ["Customer", "Operations Manager"],
  businesses: ["Investor", "CFO"],
};

export async function generateAgentPerspectives(
  ecosystem: Ecosystem,
  nodeId: string,
  decision: string
): Promise<AgentPerspective[]> {
  const node = ecosystem.nodes.find((n) => n.id === nodeId);
  if (!node) return [];

  const roles =
    NODE_AGENT_MAP[nodeId] ||
    NODE_AGENT_MAP[node.name.toLowerCase()] ||
    (["CFO", "Operations Manager"] as AgentRole[]);

  if (isOpenRouterConfigured() && !isPrebuiltEcosystem(ecosystem.id)) {
    try {
      const parsed = await openRouterJSON<{ perspectives: AgentPerspective[] }>([
        {
          role: "system",
          content: `You are Butterfly AI generating department agent perspectives. Return JSON with perspectives array. Each item needs: role (one of CFO, Customer, Operations Manager, Marketing Director, Engineer, Investor), nodeId, nodeName, perspective (1-2 sentences in that role's voice), sentiment (positive|negative|neutral|caution).`,
        },
        {
          role: "user",
          content: `Ecosystem: ${ecosystem.name}\nNode: ${node.name} — ${node.description}\nDecision: ${decision}\nGenerate perspectives for roles: ${roles.join(", ")}`,
        },
      ], { timeoutMs: 8_000 });

      if (parsed?.perspectives?.length) {
        return parsed.perspectives.map((p) => ({
          ...p,
          nodeId,
          nodeName: node.name,
        }));
      }
    } catch {
      // Fall through to templates
    }
  }

  const sentiments: AgentPerspective["sentiment"][] = [
    "caution",
    "neutral",
    "positive",
    "negative",
  ];

  return roles.map((role, i) => ({
    role,
    nodeId,
    nodeName: node.name,
    perspective: AGENT_TEMPLATES[role](node.name, decision),
    sentiment: sentiments[i % sentiments.length],
  }));
}

export function getEcosystemById(id: string): Ecosystem | null {
  return PREBUILT_ECOSYSTEMS[id] || null;
}
