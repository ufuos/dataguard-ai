// src/components/agents/AgentRunner.jsx
import React, { useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";
import AgentInputBox from "./AgentInputBox";
import Loader from "../ui/Loader";
import client from "../../api/client"; // axios instance (project layout)
import useAgentRunner from "../../hooks/useAgentRunner"; // if available
import { useAuth } from "../../hooks/useAuth"; // optional auth hook

/**
 * AgentRunner: UI for running a single agent and viewing output.
 * Props:
 *  - agentId: id of the agent to run
 *  - agent (optional): agent object for display
 *  - onComplete(output) optional callback
 *
 * Behavior:
 *  - Tries to use the project's useAgentRunner hook if present for streaming/cancel.
 *  - Falls back to a POST /api/v1/agents/:id/run/ call using client if hook is missing.
 *
 * Output handling:
 *  - Shows real-time appended output when possible.
 *  - Provides Stop button to cancel running request (uses AbortController for fallback).
 */
export default function AgentRunner({ agentId, agent, onComplete }) {
  const { user } = useAuth?.() ?? {}; // if available; harmless if undefined
  const runner = useAgentRunner?.(); // may be undefined
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      // cleanup abort if unmounted
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const appendOutput = (chunk) => {
    setOutput((p) => (p ? p + "\n" + chunk : chunk));
  };

  const handleRunViaHook = async (inputText) => {
    if (!runner || !runner.run) {
      throw new Error("Runner hook unavailable");
    }
    setOutput("");
    setError(null);
    setRunning(true);

    try {
      // the runner hook may provide `onProgress` and `stop`
      const result = await runner.run(agentId, inputText, {
        onProgress: (chunk) => appendOutput(chunk),
      });
      // final output returned
      const finalOutput = typeof result === "string" ? result : result?.output ?? "";
      if (finalOutput) setOutput((p) => (p ? p + "\n" + finalOutput : finalOutput));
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
      // call backend run endpoint - adjust path if your API differs
      const url = `${import.meta.env.VITE_API_BASE_URL ?? ""}/api/v1/agents/${agentId}/run/`;
      const resp = await client.post(
        url,
        { input: inputText },
        {
          signal: controller.signal,
          // If your backend streams, you would implement SSE or fetch streaming here.
          // This fallback assumes a normal JSON response: { output: "..." }
        }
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
    // try to stop via hook first
    if (runner?.stop) {
      try {
        runner.stop(agentId);
      } catch (err) {
        console.warn("runner.stop failed:", err);
      }
    }
    // also abort any fallback fetch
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
      <header className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold">{agent?.name ?? `Agent ${agentId}`}</h2>
          <p className="text-sm text-gray-600 mt-1">{agent?.description ?? "Run this agent with input below."}</p>
        </div>

        <div className="text-sm text-gray-500">
          <div>{user ? `User: ${user?.username ?? user?.email ?? ""}` : null}</div>
        </div>
      </header>

      <div className="mt-4">
        <AgentInputBox
          placeholder="Type instructions/goal for the agent (press Enter to submit)"
          onSubmit={handleSubmit}
          submitLabel={running ? "Running…" : "Run Agent"}
          disabled={running}
        />
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-700">Output</h3>
          <div className="flex items-center gap-2">
            {running ? (
              <button
                onClick={handleStop}
                className="px-2 py-1 text-sm rounded bg-red-100 text-red-700 hover:bg-red-200"
              >
                Stop
              </button>
            ) : null}
            <button
              onClick={() => {
                setOutput("");
                setError(null);
              }}
              className="px-2 py-1 text-sm rounded border hover:bg-gray-50"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="mt-2 min-h-[120px] rounded border bg-gray-50 p-3 text-sm whitespace-pre-wrap font-mono text-gray-800">
          {running ? (
            <div className="flex items-center gap-2">
              <Loader size="sm" />
              <span>Agent running — streaming output will appear here...</span>
            </div>
          ) : null}

          {error ? (
            <div className="text-red-600">{error}</div>
          ) : output ? (
            <div>{output}</div>
          ) : !running ? (
            <div className="text-gray-500">No output yet — run the agent to see results.</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

AgentRunner.propTypes = {
  agentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  agent: PropTypes.object,
  onComplete: PropTypes.func,
};
