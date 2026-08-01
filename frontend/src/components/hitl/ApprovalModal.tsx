import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CheckCircle2, ShieldCheck, Database, ArrowRight, Loader2, AlertTriangle, FileCode } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useAgentMutations } from '../../queries/useAgentMutations';

export interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidentId: string;
  targetUrn: string;
  generatedSql?: string;
  onSuccess?: () => void;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({
  isOpen,
  onClose,
  incidentId,
  targetUrn,
  generatedSql = '-- No SQL generated',
  onSuccess,
}) => {
  const [stewardComment, setStewardComment] = useState<string>('');
  const { approveIncidentMutation } = useAgentMutations();

  const handleApprove = async () => {
    try {
      await approveIncidentMutation.mutateAsync({
        incidentId,
        approved: true,
        comment: stewardComment.trim() || 'Approved by Data Steward.',
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to submit approval:', error);
    }
  };

  const isSubmitting = approveIncidentMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">
              Confirm Remediation Approval (HITL)
            </h3>
            <p className="text-xs text-slate-400 font-normal">
              Authorize automated SQL execution & DataHub tag write-back
            </p>
          </div>
        </div>
      }
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Database className="w-4 h-4 text-cyan-400" />
            <span>Target: <code className="text-cyan-300 font-mono">{targetUrn}</code></span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApprove}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-lg shadow-lg shadow-emerald-900/30 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Executing Write-Back...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Write-Back to DataHub</span>
                </>
              )}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Warning Banner */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-200">Steward Gatekeeper Action:</span> By approving this remediation, the synthesized SQL view will be flagged as production-ready and DataGuard AI will write back an <code className="text-emerald-300">incident_resolved</code> tag to the DataHub metadata catalog.
          </div>
        </div>

        {/* Generated SQL Code Block */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-300">
              <FileCode className="w-4 h-4 text-cyan-400" />
              LangGraph Synthesized Remediation Script
            </span>
            <span className="text-slate-500 font-mono">SQL / Postgres</span>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950/90 text-xs">
            <SyntaxHighlighter
              language="sql"
              style={vscDarkPlus}
              customStyle={{
                margin: 0,
                padding: '1rem',
                background: 'transparent',
                fontSize: '0.8rem',
              }}
            >
              {generatedSql}
            </SyntaxHighlighter>
          </div>
        </div>

        {/* Steward Notes Input */}
        <div className="space-y-2">
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-300">
            Data Steward Verification Note (Optional)
          </label>
          <textarea
            rows={3}
            value={stewardComment}
            onChange={(e) => setStewardComment(e.target.value)}
            placeholder="e.g., Verified schema compatibility with downstream BI dashboards. Safe to apply."
            className="w-full p-3 bg-slate-950/80 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
          />
        </div>
      </div>
    </Modal>
  );
};