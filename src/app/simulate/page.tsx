"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, RotateCcw, Database, Check } from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { CreateEcosystem } from "@/components/ecosystem/CreateEcosystem";
import { EcosystemGraph } from "@/components/ecosystem/EcosystemGraph";
import { NodePanel } from "@/components/ecosystem/NodePanel";
import { DecisionInput } from "@/components/simulation/DecisionInput";
import { RippleAnimation } from "@/components/simulation/RippleAnimation";
import { ImpactSummary } from "@/components/simulation/ImpactSummary";
import { ScenarioComparison } from "@/components/simulation/ScenarioComparison";
import { ValueDashboard } from "@/components/landing/ValueDashboard";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { DEMO_SCENARIOS } from "@/lib/demo-scenarios";
import type {
  Ecosystem,
  SimulationResult,
  AgentPerspective,
  Scenario,
  Timeline,
} from "@/types";

type AppStep = "create" | "ecosystem";

function SimulatePageContent() {
  const searchParams = useSearchParams();
  const demoId = searchParams.get("demo");

  const [step, setStep] = useState<AppStep>("create");
  const [ecosystem, setEcosystem] = useState<Ecosystem | null>(null);
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [showRipple, setShowRipple] = useState(false);
  const [activeNodes, setActiveNodes] = useState<Set<string>>(new Set());
  const [pulsingNode, setPulsingNode] = useState<string | null>(null);
  const [healthOverrides, setHealthOverrides] = useState<Record<string, number>>({});
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [agentPerspectives, setAgentPerspectives] = useState<AgentPerspective[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [currentDecision, setCurrentDecision] = useState("");
  const [demoLoaded, setDemoLoaded] = useState(false);
  const [supabaseEcosystemId, setSupabaseEcosystemId] = useState<string | null>(null);
  const [lastPersisted, setLastPersisted] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const handleGenerate = useCallback(async (prompt: string, ecosystemId?: string) => {
    setLoading(true);
    setGenerateError(null);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45_000);

    try {
      const res = await fetch("/api/ecosystem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, ecosystemId }),
        signal: controller.signal,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate ecosystem");
      }

      if (data.ecosystem) {
        setEcosystem(data.ecosystem);
        setSupabaseEcosystemId(data.supabaseId ?? null);
        setStep("ecosystem");
        setSimulationResult(null);
        setScenarios([]);
        setHealthOverrides({});
        setActiveNodes(new Set());

        const demo = DEMO_SCENARIOS.find((d) => d.ecosystemId === ecosystemId);
        if (demo) {
          setCurrentDecision(demo.decision);
        }
      } else {
        throw new Error("No ecosystem returned from server");
      }
    } catch (error) {
      const message =
        error instanceof Error && error.name === "AbortError"
          ? "Generation timed out. Try a demo scenario or check your API keys."
          : error instanceof Error
            ? error.message
            : "Failed to generate ecosystem";
      setGenerateError(message);
      console.error("Failed to generate ecosystem:", error);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (demoId && !demoLoaded) {
      const demo = DEMO_SCENARIOS.find((d) => d.id === demoId || d.ecosystemId === demoId);
      if (demo) {
        setDemoLoaded(true);
        handleGenerate(demo.prompt, demo.ecosystemId);
      }
    }
  }, [demoId, demoLoaded, handleGenerate]);

  const handleSimulate = useCallback(
    async (decision: string, timeline: Timeline) => {
      if (!ecosystem) return;
      setCurrentDecision(decision);
      setSimulating(true);
      setSimulationResult(null);
      setShowRipple(true);
      setHealthOverrides({});
      setActiveNodes(new Set());

      try {
        const res = await fetch("/api/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ecosystem, decision, timeline, supabaseEcosystemId }),
        });
        const data = await res.json();
        if (data.result) {
          setSimulationResult(data.result);
          setLastPersisted(Boolean(data.persisted));
        }
      } catch (error) {
        console.error("Simulation failed:", error);
        setShowRipple(false);
      } finally {
        setSimulating(false);
      }
    },
    [ecosystem, supabaseEcosystemId]
  );

  const handleRippleComplete = useCallback(
    (health: Record<string, number>) => {
      setHealthOverrides(health);
      setShowRipple(false);
      setActiveNodes(new Set());

      if (simulationResult) {
        const newScenario: Scenario = {
          id: `scenario-${Date.now()}`,
          name: simulationResult.decision,
          decision: simulationResult.decision,
          result: simulationResult,
        };
        setScenarios((prev) => {
          if (prev.length >= 2) return [prev[0], newScenario];
          return [...prev, newScenario];
        });
      }
    },
    [simulationResult]
  );

  const handlePhaseChange = useCallback(
    (nodes: Set<string>, pulsing: string | null) => {
      setActiveNodes(new Set(nodes));
      setPulsingNode(pulsing);
    },
    []
  );

  const handleNodeClick = useCallback(
    async (nodeId: string) => {
      setSelectedNodeId(nodeId);
      if (!ecosystem) return;

      setLoadingAgents(true);
      try {
        const res = await fetch("/api/agents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ecosystem,
            nodeId,
            decision: currentDecision || "Strategic change under consideration",
          }),
        });
        const data = await res.json();
        setAgentPerspectives(data.perspectives || []);
      } catch (error) {
        console.error("Failed to load agents:", error);
      } finally {
        setLoadingAgents(false);
      }
    },
    [ecosystem, currentDecision]
  );

  const handleReset = () => {
    setStep("create");
    setEcosystem(null);
    setSimulationResult(null);
    setScenarios([]);
    setHealthOverrides({});
    setActiveNodes(new Set());
    setSelectedNodeId(null);
    setCurrentDecision("");
    setSupabaseEcosystemId(null);
    setLastPersisted(false);
  };

  const selectedNode = ecosystem?.nodes.find((n) => n.id === selectedNodeId) || null;

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              {step === "ecosystem" && (
                <button
                  onClick={handleReset}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-white/60" />
                </button>
              )}
              <div>
                <h1 className="text-2xl font-bold">
                  {step === "create" ? "Create Simulation" : ecosystem?.name}
                </h1>
                {ecosystem && (
                  <p className="text-white/50 text-sm mt-1">{ecosystem.description}</p>
                )}
              </div>
            </div>
            {step === "ecosystem" && (
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="w-4 h-4 mr-2" />
                New Simulation
              </Button>
            )}
          </div>

          <AnimatePresence mode="wait">
            {step === "create" && (
              <motion.div
                key="create"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <CreateEcosystem onGenerate={handleGenerate} loading={loading} error={generateError} />
              </motion.div>
            )}

            {step === "ecosystem" && ecosystem && (
              <motion.div
                key="ecosystem"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex flex-wrap gap-4 mb-2">
                  <GlassCard className="px-4 py-2">
                    <span className="text-white/40 text-xs">Confidence</span>
                    <p className="font-semibold">{Math.round(ecosystem.confidence * 100)}%</p>
                  </GlassCard>
                  <GlassCard className="px-4 py-2">
                    <span className="text-white/40 text-xs">Entities</span>
                    <p className="font-semibold">{ecosystem.nodes.length}</p>
                  </GlassCard>
                  <GlassCard className="px-4 py-2">
                    <span className="text-white/40 text-xs">Connections</span>
                    <p className="font-semibold">{ecosystem.edges.length}</p>
                  </GlassCard>
                  {supabaseEcosystemId && (
                    <GlassCard className="px-4 py-2 border-emerald-500/20">
                      <span className="text-white/40 text-xs flex items-center gap-1">
                        <Database className="w-3 h-3" /> Supabase
                      </span>
                      <p className="font-semibold text-emerald-400 text-sm">Saved</p>
                    </GlassCard>
                  )}
                </div>

                <EcosystemGraph
                  ecosystem={ecosystem}
                  activeNodes={activeNodes}
                  pulsingNode={pulsingNode}
                  healthOverrides={healthOverrides}
                  onNodeClick={handleNodeClick}
                />

                <DecisionInput
                  onSimulate={handleSimulate}
                  loading={simulating}
                  defaultDecision={currentDecision}
                />

                {simulationResult && !showRipple && (
                  <>
                    {lastPersisted && (
                      <div className="flex items-center gap-2 text-sm text-emerald-400/80">
                        <Check className="w-4 h-4" />
                        Simulation saved to Supabase — visible on the live ripple feed
                      </div>
                    )}
                    <ImpactSummary result={simulationResult} />
                  </>
                )}

                <ScenarioComparison
                  scenarios={scenarios}
                  onAddScenario={() => {
                    if (simulationResult) {
                      const altDecision = currentDecision.includes("15%")
                        ? currentDecision.replace("15%", "5%")
                        : `${currentDecision} (alternative)`;
                      handleSimulate(altDecision, "6months");
                    }
                  }}
                  canAddMore={scenarios.length < 2 && !!simulationResult}
                />

                <ValueDashboard />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {showRipple && simulationResult && ecosystem && (
        <RippleAnimation
          result={simulationResult}
          nodes={ecosystem.nodes}
          onComplete={handleRippleComplete}
          onPhaseChange={handlePhaseChange}
        />
      )}

      {ecosystem && (
        <NodePanel
          node={selectedNode}
          ecosystem={ecosystem}
          decision={currentDecision}
          perspectives={agentPerspectives}
          onClose={() => setSelectedNodeId(null)}
          loadingAgents={loadingAgents}
        />
      )}
    </>
  );
}

export default function SimulatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SimulatePageContent />
    </Suspense>
  );
}
