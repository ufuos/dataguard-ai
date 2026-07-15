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

  // Auto-resize height based on text content length
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Reset height to calculate scrollHeight accurately
    textarea.style.height = "auto";
    // Set to scrollHeight or a minimum base height
    textarea.style.height = `${Math.max(textarea.scrollHeight, 96)}px`;
  }, [value]);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!onSubmit || !value.trim() || loading || disabled) return;
    
    try {
      setLoading(true);
      await onSubmit(value.trim());
      setValue(""); // Clear on successful run
    } catch (err) {
      console.error("AgentInputBox submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Keyboard shortcut: Shift+Enter for newline, Enter to submit
  const handleKeyDown = (e) => {
    // nativeEvent.isComposing prevents submission during IME composition (e.g., autocomplete/accents)
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit(e);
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
        className="w-full rounded border p-3 text-sm focus:outline-none focus:ring focus:ring-indigo-200 resize-none min-h-[96px] transition-all duration-100"
      />

      <div className="mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setValue("")}
          className="px-3 py-1 rounded border text-sm hover:bg-gray-50 transition-colors"
          disabled={disabled || loading || !value}
        >
          Clear
        </button>

        <button
          type="submit"
          className={`px-4 py-1 rounded text-sm text-white transition-colors ${
            disabled || loading || !value.trim()
              ? "bg-indigo-300 cursor-not-allowed"
              : "bg-indigo-600 hover:bg-indigo-700"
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