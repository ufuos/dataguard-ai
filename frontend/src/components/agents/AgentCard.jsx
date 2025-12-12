// src/components/agents/AgentCard.jsx
import React from "react";
import PropTypes from "prop-types";

/**
 * Displays an agent summary card with actions.
 * Props:
 *  - agent: { id, name, description, status, last_run_at, owner }
 *  - onRun(agent) -> called when Run is clicked
 *  - onEdit(agent) -> called when Edit is clicked
 *  - onDelete(agent) -> called when Delete is clicked
 */
export default function AgentCard({ agent, onRun, onEdit, onDelete }) {
  const statusColor = {
    idle: "bg-gray-100 text-gray-800",
    running: "bg-yellow-100 text-yellow-800",
    completed: "bg-green-100 text-green-800",
    error: "bg-red-100 text-red-800",
  }[agent?.status] ?? "bg-gray-100 text-gray-800";

  return (
    <article className="rounded-lg shadow-sm border p-4 flex flex-col justify-between bg-white">
      <div>
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold">{agent?.name ?? "Unnamed Agent"}</h3>
          <span
            className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${statusColor}`}
            aria-label={`Status: ${agent?.status ?? "unknown"}`}
          >
            {agent?.status ?? "unknown"}
          </span>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          {agent?.description ?? "No description provided."}
        </p>

        <dl className="mt-3 text-xs text-gray-500">
          <div className="flex gap-4">
            <div>
              <dt className="font-medium">Owner</dt>
              <dd>{agent?.owner ?? "—"}</dd>
            </div>
            <div>
              <dt className="font-medium">Last run</dt>
              <dd>{agent?.last_run_at ? new Date(agent.last_run_at).toLocaleString() : "Never"}</dd>
            </div>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={() => onRun?.(agent)}
          className="px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700 text-sm"
        >
          Run
        </button>

        <button
          onClick={() => onEdit?.(agent)}
          className="px-3 py-1 rounded border text-sm hover:bg-gray-50"
        >
          Edit
        </button>

        <button
          onClick={() => onDelete?.(agent)}
          className="px-3 py-1 rounded border text-sm text-red-600 hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </article>
  );
}

AgentCard.propTypes = {
  agent: PropTypes.object.isRequired,
  onRun: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};
