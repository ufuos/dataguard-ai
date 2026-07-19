import React, { useEffect, useState } from "react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import * as LucideIcons from "lucide-react"; // Import all icons to map dynamically
import { motion } from "framer-motion";
import { api } from '../lib/api'; // Updated API import

interface ApiFeature {
  t: string;    // Title
  d: string;    // Description
  icon: string; // Lucide icon key
}

export default function Features() {
  const [features, setFeatures] = useState<ApiFeature[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadFeatures() {
      try {
        // Assumes your central API client uses a standard .get() pattern 
        // Adjust the endpoint string if your route structure differs!
        const data = await api.get('/features');
        setFeatures(data);
      } catch (error) {
        console.error("Error fetching features:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadFeatures();
  }, []);

  return (
    <MarketingShell>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-12 text-center">
        <h1 className="tracking-tight text-5xl font-semibold text-slate-900 dark:text-white sm:text-6xl font-sans">
          Everything an agent needs
          <br />
          <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            to truly remember.
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-slate-600 dark:text-slate-400">
          A complete memory operating system — modeled on how humans actually remember, engineered for production AI.
        </p>
      </section>

      {/* Grid Section */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          // Simple loading skeleton state
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl border border-slate-200/40 bg-slate-100 dark:bg-slate-900" />
          ))
        ) : (
          features.map((f, i) => {
            // Dynamically resolve the icon component from Lucide icons using the string name
            const IconComponent = (LucideIcons as any)[f.icon] || LucideIcons.HelpCircle;

            return (
              <motion.div
                key={f.t}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
                className="group relative rounded-2xl border border-slate-200/60 bg-white/60 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/30 hover:shadow-[0_0_30px_-5px_rgba(99,102,241,0.15)] dark:border-slate-800/60 dark:bg-slate-950/60 dark:hover:border-indigo-500/30"
              >
                {/* Icon Wrapper */}
                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400 transition-colors group-hover:bg-indigo-500 group-hover:text-white">
                  <IconComponent className="h-5 w-5" />
                </div>

                {/* Content */}
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {f.t}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.d}
                </p>
              </motion.div>
            );
          })
        )}
      </section>
    </MarketingShell>
  );
}