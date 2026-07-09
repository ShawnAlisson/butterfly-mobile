import { NextRequest, NextResponse } from "next/server";
import { generateEcosystem, getEcosystemById } from "@/lib/ai-service";
import { saveEcosystem } from "@/lib/supabase-service";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, ecosystemId } = body;

    if (ecosystemId) {
      const existing = getEcosystemById(ecosystemId);
      if (existing) {
        let supabaseId: string | null = null;
        if (isSupabaseConfigured()) {
          supabaseId = await saveEcosystem(prompt || existing.description, existing);
        }
        return NextResponse.json({
          ecosystem: existing,
          supabaseId,
          persisted: Boolean(supabaseId),
        });
      }
    }

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const ecosystem = await generateEcosystem(prompt);
    const supabaseId = await saveEcosystem(prompt, ecosystem);

    return NextResponse.json({
      ecosystem,
      supabaseId,
      persisted: Boolean(supabaseId),
    });
  } catch (error) {
    console.error("Ecosystem generation error:", error);
    return NextResponse.json({ error: "Failed to generate ecosystem" }, { status: 500 });
  }
}
