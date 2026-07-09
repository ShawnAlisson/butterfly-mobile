"use client";

import { motion } from "framer-motion";

export function ButterflyBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-violet-900/20 via-transparent to-transparent" />

      {[...Array(5)].map((_, i) => (
        <motion.div
          key={`ripple-${i}`}
          className="absolute rounded-full border border-violet-500/20"
          style={{
            left: "50%",
            top: "40%",
            width: 100,
            height: 100,
            marginLeft: -50,
            marginTop: -50,
          }}
          animate={{
            scale: [1, 4 + i * 1.5],
            opacity: [0.4, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: i * 0.8,
            ease: "easeOut",
          }}
        />
      ))}

      <motion.div
        className="absolute left-1/2 top-[35%] -translate-x-1/2 -translate-y-1/2"
        animate={{
          y: [0, -15, 0],
          rotate: [0, 5, -5, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="opacity-30">
          <motion.path
            d="M40 40 C30 20, 10 15, 15 35 C20 45, 35 42, 40 40"
            fill="url(#wing1)"
            animate={{ scaleX: [1, 0.8, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
          <motion.path
            d="M40 40 C50 20, 70 15, 65 35 C60 45, 45 42, 40 40"
            fill="url(#wing2)"
            animate={{ scaleX: [1, 0.8, 1] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: 0.1 }}
          />
          <ellipse cx="40" cy="42" rx="3" ry="8" fill="#a78bfa" />
          <defs>
            <linearGradient id="wing1" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#8b5cf6" stopOpacity="0.6" />
              <stop offset="1" stopColor="#6366f1" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="wing2" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#a78bfa" stopOpacity="0.6" />
              <stop offset="1" stopColor="#818cf8" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50" />

      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
    </div>
  );
}
