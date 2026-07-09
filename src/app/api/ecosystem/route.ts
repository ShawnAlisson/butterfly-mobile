import { NextRequest, NextResponse } from "next/server";
import { generateEcosystem, getEcosystemById } from "@/lib/ai-service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, ecosystemId } = body;

    if (ecosystemId) {
      const existing = getEcosystemById(ecosystemId);
      if (existing) {
        return NextResponse.json({ ecosystem: existing });
      }
    }

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const ecosystem = await generateEcosystem(prompt);
    return NextResponse.json({ ecosystem });
  } catch (error) {
    console.error("Ecosystem generation error:", error);
    return NextResponse.json({ error: "Failed to generate ecosystem" }, { status: 500 });
  }
}
