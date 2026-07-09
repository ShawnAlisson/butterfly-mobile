import { NextRequest, NextResponse } from "next/server";
import { generateEcosystem, getEcosystemById } from "@/lib/ai-service";
import { saveEcosystem } from "@/lib/supabase-service";

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, ecosystemId } = body;

    if (ecosystemId) {
      const existing = getEcosystemById(ecosystemId);
      if (existing) {
        const supabaseId = await saveEcosystem(prompt || existing.description, existing);
        return NextResponse.json({
          ecosystem: existing,
          supabaseId,
          persisted: Boolean(supabaseId),
          source: "demo",
        });
      }
    }

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const { ecosystem, source } = await generateEcosystem(prompt);
    const supabaseId = await saveEcosystem(prompt, ecosystem);

    return NextResponse.json({
      ecosystem,
      supabaseId,
      persisted: Boolean(supabaseId),
      source,
    });
  } catch (error) {
    console.error("Ecosystem generation error:", error);
    return NextResponse.json({ error: "Failed to generate ecosystem" }, { status: 500 });
  }
}
