import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { UseCases } from "@/components/landing/UseCases";
import { ValueDashboard } from "@/components/landing/ValueDashboard";
import { RecentSimulations } from "@/components/landing/RecentSimulations";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <UseCases />
        <RecentSimulations />
        <ValueDashboard />

        <section className="py-24 px-6 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Ready to see the ripple?</h2>
            <p className="text-white/50 mb-8">
              Start with a demo scenario or describe your own ecosystem. Watch decisions unfold in real-time.
            </p>
            <a
              href="/simulate"
              className="inline-flex items-center px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
            >
              Create Simulation
            </a>
          </div>
        </section>

        <footer className="border-t border-white/5 py-8 px-6 text-center text-white/30 text-sm">
          <p>Butterfly AI — Every decision creates a ripple.</p>
        </footer>
      </main>
    </>
  );
}
