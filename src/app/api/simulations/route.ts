import { NextResponse } from "next/server";
import { getRecentSimulations, getSimulationStats } from "@/lib/supabase-service";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export async function GET() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        simulations: [],
        stats: { totalSimulations: 0, totalEcosystems: 0 },
        configured: false,
      });
    }

    const [simulations, stats] = await Promise.all([
      getRecentSimulations(10),
      getSimulationStats(),
    ]);

    return NextResponse.json({
      simulations,
      stats,
      configured: true,
    });
  } catch (error) {
    console.error("Failed to fetch simulations:", error);
    return NextResponse.json({ error: "Failed to fetch simulations" }, { status: 500 });
  }
}
