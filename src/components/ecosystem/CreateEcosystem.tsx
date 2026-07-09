"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { DEMO_SCENARIOS } from "@/lib/demo-scenarios";

interface CreateEcosystemProps {
  onGenerate: (prompt: string, ecosystemId?: string) => void;
  loading: boolean;
  error?: string | null;
}

export function CreateEcosystem({ onGenerate, loading, error }: CreateEcosystemProps) {
  const [prompt, setPrompt] = useState("");

  const examples = [
    "Create a SaaS company with enterprise customers, sales teams, marketing, engineering, customer success, investors and subscription revenue.",
    "A regional airline with fleet operations, pilots, fuel costs, and competitive routes.",
    "A mid-size city with residents, businesses, public services, and tax revenue.",
  ];

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm mb-4">
          <Sparkles className="w-4 h-4" />
          AI Ecosystem Generator
        </div>
        <h2 className="text-3xl font-bold mb-3">Describe your ecosystem</h2>
        <p className="text-white/50">
          Tell us about any organisation, system, or environment. AI will map the entities and relationships.
        </p>
      </motion.div>

      <GlassCard className="p-6 mb-6">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Create a SaaS company with enterprise customers, sales teams, marketing, engineering..."
          className="w-full h-32 bg-transparent text-white placeholder:text-white/30 resize-none focus:outline-none text-lg"
          disabled={loading}
        />
        <div className="flex justify-end mt-4">
          <Button
            onClick={() => onGenerate(prompt)}
            disabled={!prompt.trim() || loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate Ecosystem"
            )}
          </Button>
        </div>
        {error && (
          <p className="mt-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
            {error}
          </p>
        )}
      </GlassCard>

      <div className="mb-8">
        <p className="text-white/40 text-sm mb-3">Quick examples</p>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button
              key={ex}
              onClick={() => setPrompt(ex)}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors text-left"
            >
              {ex.slice(0, 60)}...
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-white/40 text-sm mb-4">Or try a demo scenario</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {DEMO_SCENARIOS.map((demo) => (
            <button
              key={demo.id}
              onClick={() => onGenerate(demo.prompt, demo.ecosystemId)}
              disabled={loading}
              className="group"
            >
              <GlassCard hover className="p-4 text-center">
                <p className="font-semibold group-hover:text-violet-300 transition-colors">
                  {demo.title}
                </p>
                <p className="text-xs text-white/40 mt-1 truncate">{demo.decision}</p>
              </GlassCard>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
