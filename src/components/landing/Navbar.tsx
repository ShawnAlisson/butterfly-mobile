"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-lg">
            Butterfly <span className="text-violet-400">AI</span>
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/simulate"
            className="text-sm text-white/60 hover:text-white transition-colors"
          >
            Simulate
          </Link>
          <Link
            href="/simulate"
            className="text-sm px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 transition-colors font-medium"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}
