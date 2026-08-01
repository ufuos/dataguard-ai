import React, { useState } from 'react';
import { AlertTriangle, XCircle, Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';

export interface RejectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmRejection: (reason: string) => Promise<void> | void;
  incidentId: string;
  targetUrn: string;
  isLoading?: boolean;
}

export const RejectionModal: React.FC<RejectionModalProps> = ({
  isOpen,
  onClose,
  onConfirmRejection,
  incidentId,
  targetUrn,
  isLoading = false,
}) => {
  const [reason, setReason] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    setReason('');
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a reason for rejecting the remediation script.');
      return;
    }

    try {
      setError(null);
      await onConfirmRejection(reason.trim());
      handleClose();
    } catch (err: any) {
      setError(err.message || 'Failed to reject remediation script. Please try again.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="md"
      title={
        <div className="flex items-center gap-2 text-red-400">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span className="font-semibold text-lg">Reject Remediation Script</span>
        </div>
      }
      subtitle={`Incident ID: ${incidentId}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Dataset URN Warning Header */}
        <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-slate-300 text-xs leading-relaxed">
          Rejecting this action will cancel the DataHub write-back execution for target URN:
          <code className="block mt-1 font-mono text-red-300 font-semibold truncate">
            {targetUrn}
          </code>
        </div>

        {/* Rejection Reason Input */}
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-300 mb-2">
            Rejection Reason / Steward Feedback <span className="text-red-400">*</span>
          </label>
          <textarea
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g., Column mapping incorrect, downstream table schema mismatch requires manual view adjustment..."
            className={`w-full p-3 bg-slate-950/80 border rounded-lg text-sm text-slate-100 placeholder-slate-500 transition-all focus:outline-none focus:ring-2 ${
              error
                ? 'border-red-500 focus:ring-red-500/20'
                : 'border-slate-800 focus:border-red-500/50 focus:ring-red-500/20'
            }`}
          />
          {error && <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">{error}</p>}
        </div>

        {/* Form Actions Footer inside Content */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium transition-colors shadow-lg shadow-red-600/20 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rejecting...</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4" />
                <span>Confirm Rejection</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};