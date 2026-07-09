"use client";

import { useCallback, useEffect, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { EcosystemNode, type EcosystemNodeData } from "./EcosystemNode";
import type { Ecosystem } from "@/types";

const nodeTypes = { ecosystem: EcosystemNode };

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

export function EcosystemGraph({
  ecosystem,
  activeNodes = new Set(),
  pulsingNode = null,
  healthOverrides = {},
  onNodeClick,
}: EcosystemGraphProps) {
  const initialNodes = useMemo(() => layoutNodes(ecosystem), [ecosystem]);
  const initialEdges: Edge[] = useMemo(
    () =>
      ecosystem.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        animated: activeNodes.has(edge.source) || activeNodes.has(edge.target),
        style: {
          stroke:
            activeNodes.has(edge.source) || activeNodes.has(edge.target)
              ? "#a78bfa"
              : "rgba(255,255,255,0.15)",
          strokeWidth:
            activeNodes.has(edge.source) || activeNodes.has(edge.target) ? 2 : 1,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color:
            activeNodes.has(edge.source) || activeNodes.has(edge.target)
              ? "#a78bfa"
              : "rgba(255,255,255,0.3)",
        },
      })),
    [ecosystem.edges, activeNodes]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setNodes(
      layoutNodes(ecosystem).map((node) => ({
        ...node,
        data: {
          ...(node.data as unknown as EcosystemNodeData),
          isActive: activeNodes.has(node.id),
          isPulsing: pulsingNode === node.id,
          displayHealth: healthOverrides[node.id],
        },
      }))
    );
  }, [ecosystem, activeNodes, pulsingNode, healthOverrides, setNodes]);

  useEffect(() => {
    setEdges(
      ecosystem.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        animated: activeNodes.has(edge.source) || activeNodes.has(edge.target),
        style: {
          stroke:
            activeNodes.has(edge.source) || activeNodes.has(edge.target)
              ? "#a78bfa"
              : "rgba(255,255,255,0.15)",
          strokeWidth:
            activeNodes.has(edge.source) || activeNodes.has(edge.target) ? 2 : 1,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color:
            activeNodes.has(edge.source) || activeNodes.has(edge.target)
              ? "#a78bfa"
              : "rgba(255,255,255,0.3)",
        },
      }))
    );
  }, [ecosystem.edges, activeNodes, setEdges]);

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
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="rgba(255,255,255,0.03)" gap={20} />
        <Controls
          className="!bg-white/5 !border-white/10 !rounded-xl [&>button]:!bg-transparent [&>button]:!border-white/10 [&>button]:!text-white/60 [&>button:hover]:!bg-white/10"
        />
        <MiniMap
          className="!bg-white/5 !border-white/10 !rounded-xl"
          nodeColor={() => "#8b5cf6"}
          maskColor="rgba(0,0,0,0.6)"
        />
      </ReactFlow>
    </div>
  );
}
