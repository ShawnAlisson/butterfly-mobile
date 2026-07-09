import { NextRequest, NextResponse } from "next/server";
import { generateAgentPerspectives } from "@/lib/ai-service";
import type { Ecosystem } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ecosystem, nodeId, decision } = body as {
      ecosystem: Ecosystem;
      nodeId: string;
      decision?: string;
    };

    if (!ecosystem || !nodeId) {
      return NextResponse.json(
        { error: "Ecosystem and nodeId are required" },
        { status: 400 }
      );
    }

    const perspectives = generateAgentPerspectives(
      ecosystem,
      nodeId,
      decision || "Strategic change under consideration"
    );
    return NextResponse.json({ perspectives });
  } catch (error) {
    console.error("Agent generation error:", error);
    return NextResponse.json({ error: "Failed to generate perspectives" }, { status: 500 });
  }
}
