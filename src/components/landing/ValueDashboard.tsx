"use client";

import { motion } from "framer-motion";
import { BUSINESS_VALUE } from "@/lib/mock-data";
import { GlassCard } from "@/components/ui/GlassCard";

export function ValueDashboard() {
  return (
    <section className="py-24 px-6 bg-gradient-to-b from-transparent via-violet-950/20 to-transparent">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-violet-400 text-sm font-medium uppercase tracking-wider mb-3">
            Business Value
          </p>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Quantified decision intelligence
          </h2>
          <div className="inline-block mt-4">
            <GlassCard glow className="px-8 py-4">
              <p className="text-white/50 text-sm mb-1">Estimated Annual Value</p>
              <p className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                {BUSINESS_VALUE.estimatedAnnualValue}
              </p>
            </GlassCard>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BUSINESS_VALUE.drivers.map((driver, i) => (
            <motion.div
              key={driver.name}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassCard hover className="p-6">
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{driver.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{driver.name}</h3>
                      <span className="text-violet-400 font-bold">{driver.value}</span>
                    </div>
                    <p className="text-white/50 text-sm">{driver.description}</p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
