/**
 * Formatting utilities for Omnimemory-AI
 * Functions for formatting context token usage, semantic scores, relative memory age,
 * search latency, and high-frequency memory ingestion data.
 */

import { DEFAULT_LOCALE, DEFAULT_TIMEZONE } from './constants';

/**
 * Format token counts into readable metrics (e.g., "12.5k tokens")
 */
export const formatTokenCount = (tokens: number): string => {
  return `${new Intl.NumberFormat(DEFAULT_LOCALE, {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(tokens).toLowerCase()} tokens`;
};

/**
 * Format confidence, cosine similarity, or semantic relevance scores into percentages
 */
export const formatSemanticScore = (
  score: number, 
  includeSign: boolean = false
): string => {
  // Assuming raw scores are between -1.0 and 1.0 (like cosine similarity)
  const percentage = score * 100;
  const sign = includeSign && percentage >= 0 ? '+' : '';
  return `${sign}${percentage.toFixed(1)}% match`;
};

/**
 * Format model latency or memory retrieval duration with microsecond precision if needed
 */
export const formatExecutionTime = (ms: number): string => {
  if (ms < 1) {
    return `${(ms * 1000).toFixed(0)}µs`; // Microseconds for fast cache hits
  }
  if (ms < 1000) {
    return `${ms.toFixed(0)}ms`;
  }
  return `${(ms / 1000).toFixed(2)}s`;
};

/**
 * Format date relative to memory consolidation stages (e.g., "just now", "3 days ago")
 * Crucial for long-term vs short-term memory decay calculations.
 */
export const formatRelativeMemoryAge = (date: Date | string | number): string => {
  const now = new Date();
  const target = new Date(date);
  const diffMs = now.getTime() - target.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 10) return 'in working memory';
  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(target);
};

/**
 * Format memory payload or vector embedding payload sizes
 */
export const formatMemoryPayloadSize = (bytes: number): string => {
  const units = ['B', 'KB', 'MB', 'GB'];
  let unitIndex = 0;
  let size = bytes;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

/**
 * Truncate long context strings or system prompt blocks for logs and clean console displays
 */
export const truncateContext = (text: string, maxLength: number = 60): string => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}... [truncated]`;
};

/**
 * Standardize absolute timestamps for memory metadata sheets
 */
export const formatMemoryTimestamp = (
  date: Date | string | number,
  includeTime: boolean = true
): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: DEFAULT_TIMEZONE,
    ...(includeTime && { hour: 'numeric', minute: '2-digit', second: '2-digit' }),
  };
  
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, options).format(new Date(date));
};