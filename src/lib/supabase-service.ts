import { getSupabaseServer, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Ecosystem, SimulationResult } from "@/types";

export interface SavedSimulation {
  id: string;
  ecosystem_id: string | null;
  ecosystem_name: string;
  decision: string;
  timeline: string;
  confidence: number | null;
  created_at: string;
  top_impact?: string;
}

export async function saveEcosystem(
  prompt: string,
  ecosystem: Ecosystem
): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = getSupabaseServer();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("ecosystems")
    .insert({
      prompt,
      name: ecosystem.name,
      description: ecosystem.description,
      data: ecosystem,
      confidence: ecosystem.confidence,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Supabase saveEcosystem error:", error.message);
    return null;
  }

  return data.id;
}

export async function saveSimulation(
  ecosystemId: string | null,
  ecosystemName: string,
  result: SimulationResult
): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = getSupabaseServer();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("simulations")
    .insert({
      ecosystem_id: ecosystemId,
      ecosystem_name: ecosystemName,
      decision: result.decision,
      timeline: result.timeline,
      result,
      confidence: result.confidence,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Supabase saveSimulation error:", error.message);
    return null;
  }

  return data.id;
}

export async function getRecentSimulations(limit = 8): Promise<SavedSimulation[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = getSupabaseServer();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("simulations")
    .select("id, ecosystem_id, ecosystem_name, decision, timeline, confidence, result, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Supabase getRecentSimulations error:", error.message);
    return [];
  }

  return (data || []).map((row) => {
    const result = row.result as SimulationResult;
    const firstImpact = result?.directImpact?.[0];
    return {
      id: row.id,
      ecosystem_id: row.ecosystem_id,
      ecosystem_name: row.ecosystem_name,
      decision: row.decision,
      timeline: row.timeline,
      confidence: row.confidence,
      created_at: row.created_at,
      top_impact: firstImpact
        ? `${firstImpact.nodeName}: ${firstImpact.change > 0 ? "+" : ""}${firstImpact.change}%`
        : undefined,
    };
  });
}

export async function getSimulationStats(): Promise<{
  totalSimulations: number;
  totalEcosystems: number;
}> {
  if (!isSupabaseConfigured()) {
    return { totalSimulations: 0, totalEcosystems: 0 };
  }

  const supabase = getSupabaseServer();
  if (!supabase) return { totalSimulations: 0, totalEcosystems: 0 };

  const [simRes, ecoRes] = await Promise.all([
    supabase.from("simulations").select("id", { count: "exact", head: true }),
    supabase.from("ecosystems").select("id", { count: "exact", head: true }),
  ]);

  return {
    totalSimulations: simRes.count ?? 0,
    totalEcosystems: ecoRes.count ?? 0,
  };
}
