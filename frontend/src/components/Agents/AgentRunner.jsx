import React, { useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";
import AgentInputBox from "./AgentInputBox";
import Loader from "../ui/Loader";
import client from "../../api/client"; // axios instance
import useAgentRunner from "../../hooks/useAgentRunner"; // unified runner hook
import { useAuth } from "../../hooks/useAuth"; // auth context provider

/**
 * AgentRunner: UI for running a single agent and viewing output.
 * Fully compatible with omnimemory-ai custom streaming and session memory configurations.
 */
export default function AgentRunner({ agentId, agent, onComplete }) {
  const { user } = useAuth?.() ?? {};
  const runner = useAgentRunner?.();
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  // Auto-scrolling or UI updates during streaming can hook here if needed
  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const appendOutput = (chunk) => {
    if (!chunk) return;
    setOutput((prev) => (prev ? prev + "\n" + chunk : chunk));
  };

  const handleRunViaHook = async (inputText) => {
    if (!runner || !runner.run) {
      throw new Error("Runner hook unavailable");
    }
    setOutput("");
    setError(null);
    setRunning(true);

    try {
      // Passes text to your hook provider, feeding incoming tokens into appendOutput
      const result = await runner.run(agentId, inputText, {
        onProgress: (chunk) => appendOutput(chunk),
      });
      
      const finalOutput = typeof result === "string" ? result : result?.output ?? "";
      if (finalOutput && !output.includes(finalOutput)) {
        // Fallback context validation to ensure stream wasn't missing trailing frames
        setOutput((prev) => (prev ? prev + "\n" + finalOutput : finalOutput));
      }
      onComplete?.(finalOutput);
    } catch (err) {
      console.error("AgentRunner (hook) error:", err);
      setError(err?.message ?? "Unknown error running agent");
    } finally {
      setRunning(false);
    }
  };

  const handleRunFallback = async (inputText) => {
    setOutput("");
    setError(null);
    setRunning(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "";
      const url = `${baseUrl}/api/v1/agents/${agentId}/run/`;
      
      const resp = await client.post(
        url,
        { input: inputText },
        { signal: controller.signal }
      );

      const finalOutput = resp?.data?.output ?? JSON.stringify(resp?.data ?? {});
      setOutput(finalOutput);
      onComplete?.(finalOutput);
    } catch (err) {
      if (err.name === "CanceledError" || err.name === "AbortError") {
        setError("Run cancelled");
      } else {
        console.error("AgentRunner fallback error:", err);
        setError(err?.response?.data?.detail ?? err?.message ?? "Error running agent");
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    if (runner?.stop) {
      try {
        runner.stop(agentId);
      } catch (err) {
        console.warn("runner.stop failed:", err);
      }
    }
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setRunning(false);
  };

  const handleSubmit = async (inputText) => {
    setError(null);
    setOutput("");
    if (runner?.run) {
      return handleRunViaHook(inputText);
    } else {
      return handleRunFallback(inputText);
    }
  };

  return (
    <section className="max-w-3xl mx-auto p-4 bg-white rounded shadow-sm">
      <header className="flex items-start justify-between border-b border-gray-100 pb-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{agent?.name ?? `Agent ${agentId}`}</h2>
          <p className="text-sm text-gray-500 mt-1">{agent?.description ?? "Run this agent with input below."}</p>
        </div>

        {user && (
          <div className="text-xs font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded">
            User: {user.username ?? user.email ?? "Active"}
          </div>
        )}
      </header>

      <div className="mt-4">
        <AgentInputBox
          placeholder="Type instructions/goal for the agent (press Enter to submit)"
          onSubmit={handleSubmit}
          submitLabel={running ? "Running…" : "Run Agent"}
          disabled={running}
        />
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold tracking-wide text-gray-700 uppercase">Execution Output</h3>
          <div className="flex items-center gap-2">
            {running && (
              <button
                type="button"
                onClick={handleStop}
                className="px-2 py-1 text-xs font-medium rounded bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
              >
                Stop Engine
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setOutput("");
                setError(null);
              }}
              className="px-2 py-1 text-xs font-medium rounded border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="mt-2 min-h-[140px] rounded-lg border border-gray-200 bg-gray-900 p-4 text-sm font-mono text-gray-100 shadow-inner overflow-x-auto whitespace-pre-wrap">
          {running && !output && (
            <div className="flex items-center gap-2 text-gray-400">
              <Loader size="sm" />
              <span className="animate-pulse">Handshaking stream session...</span>
            </div>
          )}

          {error ? (
            <div className="text-red-400 font-medium">⚠️ Error: {error}</div>
          ) : output ? (
            <div>{output}</div>
          ) : !running ? (
            <div className="text-gray-500 italic">Console idle. Awaiting instruction block execution...</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

AgentRunner.propTypes = {
  agentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  agent: PropTypes.shape({
    name: PropTypes.string,
    description: PropTypes.string,
  }),
  onComplete: PropTypes.func,
};