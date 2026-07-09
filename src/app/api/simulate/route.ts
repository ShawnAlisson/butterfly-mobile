import { NextRequest, NextResponse } from "next/server";
import { simulateDecision } from "@/lib/ai-service";
import { saveSimulation } from "@/lib/supabase-service";
import type { Ecosystem, Timeline } from "@/types";

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ecosystem, decision, timeline, supabaseEcosystemId } = body as {
      ecosystem: Ecosystem;
      decision: string;
      timeline?: Timeline;
      supabaseEcosystemId?: string | null;
    };

    if (!ecosystem || !decision) {
      return NextResponse.json(
        { error: "Ecosystem and decision are required" },
        { status: 400 }
      );
    }

    const result = await simulateDecision(ecosystem, decision, timeline || "6months");

    // Don't block the response on Supabase — save in background
    void saveSimulation(supabaseEcosystemId ?? null, ecosystem.name, result);

    return NextResponse.json({
      result,
      persisted: false,
    });
  } catch (error) {
    console.error("Simulation error:", error);
    return NextResponse.json({ error: "Failed to simulate decision" }, { status: 500 });
  }
}
