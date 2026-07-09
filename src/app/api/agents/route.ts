import { NextResponse } from "next/server";
import { generateAgentPerspectives } from "@/lib/ai-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { ecosystem, nodeId, decision } = body;

    if (!ecosystem || !nodeId) {
      return NextResponse.json(
        { error: "Ecosystem and nodeId are required" },
        { status: 400 }
      );
    }

    const perspectives = await generateAgentPerspectives(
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
