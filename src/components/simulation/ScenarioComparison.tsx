"use client";

import { motion } from "framer-motion";
import { GitCompare } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import type { Scenario } from "@/types";

interface ScenarioComparisonProps {
  scenarios: Scenario[];
  onAddScenario: () => void;
  canAddMore: boolean;
}

export function ScenarioComparison({
  scenarios,
  onAddScenario,
  canAddMore,
}: ScenarioComparisonProps) {
  if (scenarios.length === 0) return null;

  const metrics = ["Revenue", "Customer impact", "Risk", "Operational impact"];

  const getMetricValue = (scenario: Scenario, metric: string): string => {
    const impacts = [
      ...scenario.result.directImpact,
      ...scenario.result.indirectImpact,
    ];

    switch (metric) {
      case "Revenue": {
        const rev = impacts.find((i) =>
          i.nodeName.toLowerCase().includes("revenue")
        );
        return rev ? `${rev.change > 0 ? "+" : ""}${rev.change}%` : "N/A";
      }
      case "Customer impact": {
        const cust = impacts.find(
          (i) =>
            i.nodeName.toLowerCase().includes("customer") ||
            i.nodeName.toLowerCase().includes("passenger") ||
            i.nodeName.toLowerCase().includes("resident")
        );
        return cust ? `${cust.change > 0 ? "+" : ""}${cust.change}%` : "N/A";
      }
      case "Risk": {
        const negatives = impacts.filter((i) => i.direction === "negative").length;
        return negatives > 2 ? "High" : negatives > 0 ? "Medium" : "Low";
      }
      case "Operational impact": {
        const ops = impacts.find((i) =>
          i.nodeName.toLowerCase().includes("operation")
        );
        return ops ? `${ops.change > 0 ? "+" : ""}${ops.change}%` : "Moderate";
      }
      default:
        return "N/A";
    }
  };

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-violet-400" />
          <h3 className="text-lg font-semibold">Compare Scenarios</h3>
        </div>
        {canAddMore && (
          <Button variant="secondary" size="sm" onClick={onAddScenario}>
            Add Scenario
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {scenarios.map((scenario, i) => (
          <motion.div
            key={scenario.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <GlassCard className="p-5">
              <div className="mb-4">
                <p className="text-violet-400 text-sm font-medium mb-1">
                  Scenario {String.fromCharCode(65 + i)}
                </p>
                <p className="font-semibold">{scenario.name}</p>
                <p className="text-white/40 text-sm mt-1">{scenario.decision}</p>
              </div>

              <div className="space-y-3">
                {metrics.map((metric) => {
                  const value = getMetricValue(scenario, metric);
                  const isPositive = value.startsWith("+");
                  const isNegative = value.startsWith("-");

                  return (
                    <div key={metric} className="flex items-center justify-between">
                      <span className="text-sm text-white/50">{metric}</span>
                      <span
                        className={`text-sm font-medium ${
                          isPositive
                            ? "text-emerald-400"
                            : isNegative
                              ? "text-red-400"
                              : "text-white/70"
                        }`}
                      >
                        {value}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-white/5">
                <span className="text-xs text-white/40">
                  Confidence: {Math.round(scenario.result.confidence * 100)}%
                </span>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
