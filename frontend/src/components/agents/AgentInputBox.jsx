// src/components/agents/AgentInputBox.jsx
import React, { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";

/**
 * A reusable input box used to provide instructions/inputs to an agent.
 * Props:
 *  - initialValue: string
 *  - placeholder: string
 *  - onSubmit(value) -> Promise or void
 *  - submitLabel: string
 *  - disabled: boolean
 */
export default function AgentInputBox({
  initialValue = "",
  placeholder = "Describe what you want the agent to do...",
  onSubmit,
  submitLabel = "Run",
  disabled = false,
}) {
  const [value, setValue] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!onSubmit || !value.trim()) return;
    try {
      setLoading(true);
      await onSubmit(value.trim());
    } catch (err) {
      // caller can show error; keep local handling minimal
      console.error("AgentInputBox submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  // keyboard shortcut: Shift+Enter for newline, Enter to submit
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <label htmlFor="agent-input" className="sr-only">
        Agent input
      </label>

      <textarea
        id="agent-input"
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled || loading}
        rows={4}
        className="w-full rounded border p-3 text-sm focus:outline-none focus:ring focus:ring-indigo-200 resize-none"
      />

      <div className="mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setValue("")}
          className="px-3 py-1 rounded border text-sm hover:bg-gray-50"
          disabled={disabled || loading || !value}
        >
          Clear
        </button>

        <button
          type="submit"
          className={`px-4 py-1 rounded text-sm text-white ${disabled || loading ? "bg-indigo-300 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          disabled={disabled || loading || !value.trim()}
        >
          {loading ? "Running…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

AgentInputBox.propTypes = {
  initialValue: PropTypes.string,
  placeholder: PropTypes.string,
  onSubmit: PropTypes.func.isRequired,
  submitLabel: PropTypes.string,
  disabled: PropTypes.bool,
};
