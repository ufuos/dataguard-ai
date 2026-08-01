import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { 
  Code2, 
  Copy, 
  Check, 
  CheckCircle2, 
  XCircle, 
  Database, 
  AlertTriangle,
  Terminal,
  ArrowUpRight
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export interface SqlPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidentId: string;
  targetUrn: string;
  sqlQuery: string;
  isEditable?: boolean;
  status?: 'AWAITING_APPROVAL' | 'RESOLVED' | 'REJECTED' | 'ANALYZING';
  onApprove?: (incidentId: string, updatedSql?: string) => void;
  onReject?: (incidentId: string) => void;
  isSubmitting?: boolean;
}

export const SqlPreviewModal: React.FC<SqlPreviewModalProps> = ({
  isOpen,
  onClose,
  incidentId,
  targetUrn,
  sqlQuery,
  isEditable = false,
  status = 'AWAITING_APPROVAL',
  onApprove,
  onReject,
  isSubmitting = false,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [currentSql, setCurrentSql] = useState<string>(sqlQuery);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  // Sync state if prop changes
  React.useEffect(() => {
    setCurrentSql(sqlQuery);
  }, [sqlQuery]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentSql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy SQL to clipboard:', err);
    }
  };

  const handleApprove = () => {
    if (onApprove) {
      onApprove(incidentId, currentSql);
    }
  };

  const handleReject = () => {
    if (onReject) {
      onReject(incidentId);
    }
  };

  // Extract clean dataset name from DataHub URN (e.g. urn:li:dataset:(urn:li:dataPlatform:snowflake,orders,PROD))
  const datasetName = targetUrn ? targetUrn.split(',').slice(-2, -1)[0] || targetUrn : 'Unknown Dataset';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-slate-100 tracking-tight">
                AI Generated Remediation SQL
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-medium rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 uppercase">
                GPT-4o Synthesized
              </span>
            </div>
            <p className="text-xs text-slate-400 font-normal flex items-center gap-1.5 mt-0.5">
              <Database className="w-3.5 h-3.5 text-slate-500" />
              Target URN: <span className="font-mono text-slate-300">{targetUrn}</span>
            </p>
          </div>
        </div>
      }
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>HITL Governance: Approval will trigger DataHub write-back.</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Close
            </Button>

            {status === 'AWAITING_APPROVAL' && onReject && (
              <Button
                variant="danger"
                onClick={handleReject}
                isLoading={isSubmitting}
                leftIcon={<XCircle className="w-4 h-4" />}
              >
                Reject Fix
              </Button>
            )}

            {status === 'AWAITING_APPROVAL' && onApprove && (
              <Button
                variant="primary"
                onClick={handleApprove}
                isLoading={isSubmitting}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                Approve & Execute Write-back
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Header Controls Bar */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/80 border border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>Remediation Schema View:</span>
            <span className="font-mono text-cyan-300 font-medium">{datasetName}_remediated</span>
          </div>

          <div className="flex items-center gap-2">
            {isEditable && (
              <button
                type="button"
                onClick={() => setIsEditMode(!isEditMode)}
                className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              >
                {isEditMode ? 'View Syntax' : 'Edit Script'}
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code Editor / Syntax Viewer Container */}
        <div className="relative rounded-xl border border-slate-800 overflow-hidden bg-[#1e1e1e] font-mono text-xs">
          {isEditMode ? (
            <textarea
              value={currentSql}
              onChange={(e) => setCurrentSql(e.target.value)}
              className="w-full h-80 p-4 bg-[#1e1e1e] text-slate-200 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500/50 resize-none leading-relaxed"
              placeholder="-- Edit SQL remediation script here..."
            />
          ) : (
            <div className="max-h-80 overflow-y-auto custom-scrollbar">
              <SyntaxHighlighter
                language="sql"
                style={vscDarkPlus}
                customStyle={{
                  margin: 0,
                  padding: '1.25rem',
                  fontSize: '0.8125rem',
                  lineHeight: '1.6',
                  background: 'transparent',
                }}
                showLineNumbers
              >
                {currentSql || '-- No SQL remediation script available for this incident.'}
              </SyntaxHighlighter>
            </div>
          )}
        </div>

        {/* Context Information Box */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-400 flex items-start gap-3">
          <ArrowUpRight className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-slate-300">What happens after approval?</p>
            <p className="mt-0.5 text-slate-400 leading-relaxed">
              DataGuard AI will execute the SQL remediation against target infrastructure and tag the entity URN in <span className="text-cyan-400 font-mono">DataHub</span> with <span className="text-emerald-400 font-mono">`incident_resolved`</span>, propagating updated schema metadata across downstream lineage nodes.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};