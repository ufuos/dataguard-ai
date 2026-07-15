import React from "react";
import PropTypes from "prop-types";

/**
 * Displays an agent summary card with actions for the OmniMemory AI ecosystem.
 * Props:
 *  - agent: { id, name, description, status, last_run_at, owner }
 *  - onRun(agent) -> called when Run is clicked
 *  - onEdit(agent) -> called when Edit is clicked
 *  - onDelete(agent) -> called when Delete is clicked
 */
export default function AgentCard({ agent, onRun, onEdit, onDelete }) {
  const statusConfig = {
    idle: {
      badge: "bg-slate-100 text-slate-700 border-slate-200",
      dot: "bg-slate-400"
    },
    running: {
      badge: "bg-amber-50 text-amber-700 border-amber-200 animate-pulse",
      dot: "bg-amber-500"
    },
    completed: {
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dot: "bg-emerald-500"
    },
    error: {
      badge: "bg-rose-50 text-rose-700 border-rose-200",
      dot: "bg-rose-500"
    },
  }[agent?.status] ?? {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-400"
  };

  return (
    <article className="group relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md flex flex-col justify-between">
      <div>
        {/* Header: Name and Status Badge */}
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
            {agent?.name ?? "Unnamed Agent"}
          </h3>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-full border ${statusConfig.badge}`}
            aria-label={`Status: ${agent?.status ?? "unknown"}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
            <span className="capitalize">{agent?.status ?? "unknown"}</span>
          </span>
        </div>

        {/* Description */}
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-2">
          {agent?.description ?? "No description provided."}
        </p>

        {/* Metadata Grid */}
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-3 text-xs">
          <div>
            <span className="block font-medium text-slate-400 uppercase tracking-wider text-[10px]">Owner</span>
            <span className="mt-0.5 block font-medium text-slate-700 truncate">{agent?.owner ?? "—"}</span>
          </div>
          <div>
            <span className="block font-medium text-slate-400 uppercase tracking-wider text-[10px]">Last Active</span>
            <span className="mt-0.5 block font-medium text-slate-700 truncate">
              {agent?.last_run_at ? new Date(agent.last_run_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' }) : "Never"}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
        <button
          onClick={() => onRun?.(agent)}
          disabled={agent?.status === "running"}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:pointer-events-none shadow-sm transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Run
        </button>

        <button
          onClick={() => onEdit?.(agent)}
          className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 transition-colors"
          title="Edit Agent"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>

        <button
          onClick={() => onDelete?.(agent)}
          className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 text-slate-400 bg-white hover:border-rose-200 hover:text-rose-600 hover:bg-rose-50 active:bg-rose-100 transition-colors"
          title="Delete Agent"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </article>
  );
}

AgentCard.propTypes = {
  agent: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string,
    description: PropTypes.string,
    status: PropTypes.oneOf(["idle", "running", "completed", "error"]),
    last_run_at: PropTypes.string,
    owner: PropTypes.string,
  }).isRequired,
  onRun: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};