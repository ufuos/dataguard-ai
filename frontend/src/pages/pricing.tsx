import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function Pricing() {
  const { data: plans, isLoading } = useQuery({ queryKey: ['pricing-plans'], queryFn: api.pricing.list });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-6">
      <div className="max-w-4xl w-full space-y-8 text-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-slate-900 dark:text-white">Resource Allocation Matrix</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Scale memory bounds, processing clusters, and context token windows to match agent execution.</p>
        </div>

        {isLoading ? (
          <div className="text-center text-xs text-slate-400 animate-pulse">Retrieving pricing matrices...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {plans?.map((plan) => (
              <div key={plan.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider">{plan.name}</h3>
                  <div className="flex items-baseline text-slate-900 dark:text-white">
                    <span className="text-4xl font-extrabold tracking-tight">${plan.price}</span>
                    <span className="ml-1 text-xs text-slate-400">/mo</span>
                  </div>
                  <ul className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <span className="text-indigo-600 font-bold">✓</span> {feat}
                      </li>
                    ))}
                  </ul>
                </div>
                <button className="mt-6 w-full py-2 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-medium text-xs rounded-lg shadow-sm transition-all text-center">
                  Provision Allocation
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}