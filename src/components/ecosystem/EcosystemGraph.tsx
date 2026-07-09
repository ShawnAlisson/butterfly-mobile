"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  ReactFlowProvider,
  type Node,
  type Edge,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { EcosystemNode, type EcosystemNodeData } from "./EcosystemNode";
import type { Ecosystem } from "@/types";

const nodeTypes = { ecosystem: EcosystemNode };
const EMPTY_ACTIVE = new Set<string>();
const EMPTY_HEALTH: Record<string, number> = {};

interface EcosystemGraphProps {
  ecosystem: Ecosystem;
  activeNodes?: Set<string>;
  pulsingNode?: string | null;
  healthOverrides?: Record<string, number>;
  onNodeClick?: (nodeId: string) => void;
}

function layoutNodes(ecosystem: Ecosystem): Node[] {
  const count = ecosystem.nodes.length;
  const radius = 300;
  const centerX = 450;
  const centerY = 350;

  return ecosystem.nodes.map((node, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    const importanceOffset =
      node.importance === "critical" ? 0 : node.importance === "high" ? 30 : 60;
    const r = radius - importanceOffset;

    return {
      id: node.id,
      type: "ecosystem",
      position: node.position || {
        x: centerX + r * Math.cos(angle),
        y: centerY + r * Math.sin(angle),
      },
      data: {
        label: node.name,
        icon: node.icon,
        metric: node.metric,
        metricValue: node.metricValue,
        healthScore: node.healthScore,
        importance: node.importance,
      } satisfies EcosystemNodeData,
    };
  });
}

function buildEdges(ecosystem: Ecosystem, activeNodes: Set<string>): Edge[] {
  return ecosystem.edges.map((edge) => {
    const isActive = activeNodes.has(edge.source) || activeNodes.has(edge.target);
    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      animated: isActive,
      style: {
        stroke: isActive ? "#a78bfa" : "rgba(255,255,255,0.15)",
        strokeWidth: isActive ? 2 : 1,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: isActive ? "#a78bfa" : "rgba(255,255,255,0.3)",
      },
    };
  });
}

function FitViewOnce({ ecosystemId }: { ecosystemId: string }) {
  const { fitView } = useReactFlow();
  const lastId = useRef<string | null>(null);

  useEffect(() => {
    if (lastId.current === ecosystemId) return;
    lastId.current = ecosystemId;
    const timer = setTimeout(() => fitView({ padding: 0.2 }), 100);
    return () => clearTimeout(timer);
  }, [ecosystemId, fitView]);

  return null;
}

function EcosystemGraphInner({
  ecosystem,
  activeNodes = EMPTY_ACTIVE,
  pulsingNode = null,
  healthOverrides = EMPTY_HEALTH,
  onNodeClick,
}: EcosystemGraphProps) {
  const activeKey = useMemo(() => [...activeNodes].sort().join(","), [activeNodes]);
  const healthKey = useMemo(() => JSON.stringify(healthOverrides), [healthOverrides]);

  const nodes = useMemo(
    () =>
      layoutNodes(ecosystem).map((node) => ({
        ...node,
        data: {
          ...(node.data as unknown as EcosystemNodeData),
          isActive: activeNodes.has(node.id),
          isPulsing: pulsingNode === node.id,
          displayHealth: healthOverrides[node.id],
        },
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- activeKey/healthKey capture Set/Record changes
    [ecosystem, activeKey, pulsingNode, healthKey]
  );

  const edges = useMemo(
    () => buildEdges(ecosystem, activeNodes),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ecosystem, activeKey]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeClick?.(node.id);
    },
    [onNodeClick]
  );

  return (
    <div className="w-full h-[500px] md:h-[600px] rounded-2xl border border-white/10 overflow-hidden bg-[#0a0a0f]/50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <FitViewOnce ecosystemId={ecosystem.id} />
        <Background color="rgba(255,255,255,0.03)" gap={20} />
        <Controls className="!bg-white/5 !border-white/10 !rounded-xl [&>button]:!bg-transparent [&>button]:!border-white/10 [&>button]:!text-white/60 [&>button:hover]:!bg-white/10" />
        <MiniMap
          className="!bg-white/5 !border-white/10 !rounded-xl"
          nodeColor={() => "#8b5cf6"}
          maskColor="rgba(0,0,0,0.6)"
        />
      </ReactFlow>
    </div>
  );
}

export function EcosystemGraph(props: EcosystemGraphProps) {
  return (
    <ReactFlowProvider>
      <EcosystemGraphInner {...props} />
    </ReactFlowProvider>
  );
}
