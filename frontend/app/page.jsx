"use client";

import Link from "next/link";
import Model3D from "../components/Model3D";
import { ArrowRight, ShieldCheck, Zap, Layers } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center overflow-x-hidden">
      {/* Hero Section */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-8"
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm font-medium">
            Live on Flow Testnet
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white leading-tight">
            The Consumer <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              DeFi OS
            </span>
          </h1>
          <p className="text-lg text-textMuted max-w-lg leading-relaxed">
            One master app. Multiple automated smart contracts. Autosave, invest, manage goals, and handle subscriptions without thinking about crypto complexity.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-2 bg-primary hover:bg-primaryHover text-black px-6 py-3 rounded-lg font-semibold transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] w-full sm:w-auto"
            >
              Launch App <ArrowRight size={18} />
            </Link>
            <Link
              href="/whitepaper"
              className="flex items-center justify-center gap-2 border border-white/20 hover:border-white/40 text-white px-6 py-3 rounded-lg font-semibold transition-all w-full sm:w-auto"
            >
              Read Whitepaper
            </Link>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full"></div>
          <Model3D />
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="w-full bg-card/50 border-t border-white/5 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Complete Financial Automation</h2>
            <p className="text-textMuted max-w-2xl mx-auto">One central controller manages your funds securely across multiple strategy contracts.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-black/40 border border-white/10 p-8 rounded-2xl hover:border-primary/50 transition-colors">
              <Zap className="text-primary mb-4" size={32} />
              <h3 className="text-xl font-semibold mb-2">Automated Savings</h3>
              <p className="text-textMuted">Set it and forget it. Daily or weekly deposits directly into your yield-bearing vault.</p>
            </div>
            <div className="bg-black/40 border border-white/10 p-8 rounded-2xl hover:border-primary/50 transition-colors">
              <ShieldCheck className="text-primary mb-4" size={32} />
              <h3 className="text-xl font-semibold mb-2">Goal Lockers</h3>
              <p className="text-textMuted">Isolate funds for specific goals like a laptop or travel, securely constrained by smart contracts.</p>
            </div>
            <div className="bg-black/40 border border-white/10 p-8 rounded-2xl hover:border-primary/50 transition-colors">
              <Layers className="text-primary mb-4" size={32} />
              <h3 className="text-xl font-semibold mb-2">Auto Investment</h3>
              <p className="text-textMuted">Idle cash is swept into auto-rebalancing portfolios. The money works while you sleep.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
