import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns';

/**
 * Formats ISO date strings into human-readable relative time.
 * Example: "5 minutes ago"
 */
export const formatRelativeTime = (isoString?: string | null): string => {
  if (!isoString) return 'N/A';

  try {
    const date = parseISO(isoString);

    if (!isValid(date)) return 'Invalid Date';

    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return 'Invalid Date';
  }
};

/**
 * Formats ISO date strings into readable timestamps.
 * Example: "Jul 30, 2026 • 09:15 AM"
 */
export const formatDateTime = (isoString?: string |null): string => {
  if (!isoString) return 'N/A';

  try {
    const date = parseISO(isoString);

    if (!isValid(date)) return 'Invalid Date';

    return format(date, 'MMM d, yyyy • hh:mm a');
  } catch {
    return 'Invalid Date';
  }
};

/**
 * Extracts platform and dataset name from a DataHub Dataset URN.
 *
 * Example:
 * urn:li:dataset:(urn:li:dataPlatform:snowflake,prod.orders,PROD)
 *
 * =>
 * {
 *   platform: "Snowflake",
 *   datasetName: "prod.orders"
 * }
 */
export const parseDataHubUrn = (
  urn?: string | null
): { platform: string; datasetName: string } => {
  if (!urn)
    return {
      platform: 'Unknown',
      datasetName: 'Unknown Dataset',
    };

  try {
    const match = urn.match(
      /^urn:li:dataset:\(urn:li:dataPlatform:([^,]+),([^,]+),/i
    );

    if (!match)
      throw new Error('Invalid DataHub URN');

    const [, rawPlatform, rawDataset] = match;

    return {
      platform:
        rawPlatform.charAt(0).toUpperCase() +
        rawPlatform.slice(1).toLowerCase(),
      datasetName: rawDataset,
    };
  } catch {
    return {
      platform: 'DataHub',
      datasetName: urn,
    };
  }
};

/**
 * Truncates SQL queries for preview cards.
 */
export const truncateSql = (
  sql?: string | null,
  maxLength = 120
): string => {
  if (!sql) return '-- No SQL generated yet';

  const cleaned = sql.replace(/\s+/g, ' ').trim();

  return cleaned.length > maxLength
    ? `${cleaned.slice(0, maxLength)}...`
    : cleaned;
};

/**
 * Status badge styling.
 */
export const getStatusBadgeStyles = (
  status?: string
): {
  bg: string;
  text: string;
  border: string;
  label: string;
} => {
  const normalized = status?.trim().toUpperCase();

  switch (normalized) {
    case 'OPEN':
    case 'DETECTED':
      return {
        bg: 'bg-amber-500/10',
        text: 'text-amber-400',
        border: 'border-amber-500/20',
        label: 'Detected',
      };

    case 'ANALYZING':
    case 'IN_PROGRESS':
      return {
        bg: 'bg-cyan-500/10',
        text: 'text-cyan-400',
        border: 'border-cyan-500/20',
        label: 'Analyzing Lineage',
      };

    case 'AWAITING_APPROVAL':
    case 'HITL_REVIEW':
      return {
        bg: 'bg-purple-500/10',
        text: 'text-purple-400',
        border: 'border-purple-500/20',
        label: 'Awaiting HITL Approval',
      };

    case 'RESOLVED':
    case 'APPROVED':
      return {
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-400',
        border: 'border-emerald-500/20',
        label: 'Resolved',
      };

    case 'FAILED':
    case 'REJECTED':
      return {
        bg: 'bg-rose-500/10',
        text: 'text-rose-400',
        border: 'border-rose-500/20',
        label: 'Failed',
      };

    default:
      return {
        bg: 'bg-slate-500/10',
        text: 'text-slate-400',
        border: 'border-slate-500/20',
        label: status ?? 'Unknown',
      };
  }
};

/**
 * Severity badge styling.
 */
export const getSeverityBadgeStyles = (
  severity?: string
): {
  bg: string;
  text: string;
  border: string;
} => {
  const normalized = severity?.trim().toUpperCase();

  switch (normalized) {
    case 'CRITICAL':
    case 'P0':
      return {
        bg: 'bg-rose-500/10',
        text: 'text-rose-400',
        border: 'border-rose-500/30',
      };

    case 'HIGH':
    case 'P1':
      return {
        bg: 'bg-orange-500/10',
        text: 'text-orange-400',
        border: 'border-orange-500/30',
      };

    case 'MEDIUM':
    case 'P2':
      return {
        bg: 'bg-amber-500/10',
        text: 'text-amber-400',
        border: 'border-amber-500/30',
      };

    case 'LOW':
    case 'P3':
      return {
        bg: 'bg-slate-500/10',
        text: 'text-slate-400',
        border: 'border-slate-500/30',
      };

    default:
      return {
        bg: 'bg-slate-500/10',
        text: 'text-slate-400',
        border: 'border-slate-500/30',
      };
  }
};

/**
 * Converts LangGraph node IDs into display names.
 */
const NODE_NAMES: Record<string, string> = {
  read_context: '1. DataHub Context Extraction',
  generate_fix: '2. LLM Remediation Synthesis',
  write_back: '3. DataHub Metadata Writeback',
};

export const formatNodeName = (nodeName: string): string => {
  return (
    NODE_NAMES[nodeName] ??
    nodeName
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
};