import React from "react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const tiers = [
  { 
    name: "Hobby", 
    price: "$0", 
    desc: "For builders exploring agent memory.", 
    cta: "Start free",
    features: ["10,000 vectors", "1 project", "Community support", "Standard recall (200ms)"] 
  },
  { 
    name: "Pro", 
    price: "$29", 
    desc: "For production-grade AI products.", 
    cta: "Start 14-day trial", 
    featured: true,
    features: ["1M vectors", "Unlimited projects", "Sub-50ms recall", "Autonomous insights", "Priority support"] 
  },
  { 
    name: "Enterprise", 
    price: "Custom", 
    desc: "For teams that need scale, security, and SLAs.", 
    cta: "Talk to sales",
    features: ["Unlimited vectors", "SSO + SCIM", "VPC peering", "Audit logs & DPA", "99.99% SLA"] 
  },
];

export default function Pricing() {
  return (
    <MarketingShell>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-12 text-center">
        <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl font-sans">
          Pricing that{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            scales with recall.
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-zinc-400">
          Pay for what your agents remember. Upgrade as your memory grows.
        </p>
      </section>

      {/* Pricing Cards Grid */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-24 md:grid-cols-3">
        {tiers.map((t) => (
          <div
            key={t.name}
            className={cn(
              "relative rounded-3xl p-8 transition-all duration-300",
              t.featured
                ? "bg-zinc-900/80 backdrop-blur-xl border border-purple-500/40 shadow-[0_0_40px_rgba(139,92,246,0.15)] ring-1 ring-purple-500/30"
                : "bg-zinc-900/40 backdrop-blur-md border border-zinc-800 hover:border-zinc-700"
            )}
          >
            {/* Featured Badge */}
            {t.featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-1 text-xs font-semibold tracking-wide text-white uppercase shadow-md">
                Most popular
              </span>
            )}

            {/* Tier Header */}
            <h3 className="text-xl font-bold text-white">{t.name}</h3>
            <p className="mt-2 text-sm text-zinc-400 min-h-[40px]">{t.desc}</p>
            
            {/* Pricing Details */}
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold tracking-tight text-white">
                {t.price}
              </span>
              {t.price.startsWith("$") && t.price !== "$0" && (
                <span className="text-sm font-medium text-zinc-500">/mo</span>
              )}
            </div>

            {/* CTA Action */}
            <a href="/register" className="block mt-6">
              <Button
                variant={t.featured ? "default" : "outline"}
                className={cn(
                  "w-full rounded-xl py-6 font-medium shadow-sm transition-all",
                  t.featured 
                    ? "bg-purple-600 hover:bg-purple-500 text-white border-none" 
                    : "border-zinc-700 hover:bg-zinc-800 text-zinc-200"
                )}
              >
                {t.cta}
              </Button>
            </a>

            {/* Features List */}
            <ul className="mt-8 space-y-3.5 text-sm border-t border-zinc-800/80 pt-6">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-zinc-300">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </MarketingShell>
  );
}