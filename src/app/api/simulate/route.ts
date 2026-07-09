import { NextRequest, NextResponse } from "next/server";
import { simulateDecision } from "@/lib/ai-service";
import type { Ecosystem, Timeline } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ecosystem, decision, timeline } = body as {
      ecosystem: Ecosystem;
      decision: string;
      timeline?: Timeline;
    };

    if (!ecosystem || !decision) {
      return NextResponse.json(
        { error: "Ecosystem and decision are required" },
        { status: 400 }
      );
    }

    const result = await simulateDecision(ecosystem, decision, timeline || "6months");
    return NextResponse.json({ result });
  } catch (error) {
    console.error("Simulation error:", error);
    return NextResponse.json({ error: "Failed to simulate decision" }, { status: 500 });
  }
}
