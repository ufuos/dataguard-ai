/**
 * Utility helper functions
 * Common utilities used throughout the omnimemory-ai application
 */

import { AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } from './constants';

/**
 * Safely parse JSON with fallback
 */
export const safeJsonParse = <T>(json: string | null, fallback: T): T => {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
};

/**
 * Local storage helpers with type safety
 */
export const storage = {
  get: <T>(key: string, fallback: T): T => {
    const item = localStorage.getItem(key);
    return safeJsonParse(item, fallback);
  },
  set: <T>(key: string, value: T): void => {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove: (key: string): void => {
    localStorage.removeItem(key);
  },
  clear: (): void => {
    localStorage.clear();
  },
};

/**
 * Auth token management
 */
export const authStorage = {
  getToken: (): string | null => localStorage.getItem(AUTH_TOKEN_KEY),
  setToken: (token: string): void => localStorage.setItem(AUTH_TOKEN_KEY, token),
  getRefreshToken: (): string | null => localStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string): void => localStorage.setItem(REFRESH_TOKEN_KEY, token),
  getUser: <T>(): T | null => storage.get(USER_KEY, null),
  setUser: <T>(user: T): void => storage.set(USER_KEY, user),
  clearAuth: (): void => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

/**
 * Generate unique ID (Prefixed for easy categorization, e.g., 'mem', 'user')
 */
export const generateId = (prefix?: string): string => {
  const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  return prefix ? `${prefix}_${id}` : id;
};

/**
 * Debounce function
 */
export const debounce = <T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};

/**
 * Throttle function
 */
export const throttle = <T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * Delay/sleep utility
 */
export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Clamp number between min and max
 */
export const clamp = (num: number, min: number, max: number): number =>
  Math.min(Math.max(num, min), max);

/**
 * Check if object is empty
 */
export const isEmpty = (obj: object): boolean =>
  Object.keys(obj).length === 0;

/**
 * Capitalize first letter
 */
export const capitalize = (str: string): string =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

/**
 * Truncate string with ellipsis
 */
export const truncate = (str: string, length: number): string =>
  str.length > length ? `${str.substring(0, length)}...` : str;

/**
 * Get initials from name
 */
export const getInitials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

/**
 * Calculate percentage
 */
export const calculatePercentage = (value: number, total: number): number =>
  total === 0 ? 0 : Math.round((value / total) * 100);

/**
 * Get greeting based on time of day
 */
export const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};


/* ==========================================================================
   OMNIMEMORY AI SPECIFIC UTILITIES
   ========================================================================== */

/**
 * Rough estimation of token count for text strings.
 * Standard fallback metric when ticktoken/cl100k_base isn't loaded client-side.
 * ~4 characters per token rule-of-thumb.
 */
export const estimateTokenCount = (text: string): number => {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
};

/**
 * Calculates cosine similarity between two vector embeddings.
 * Used for ranking semantic memory relevance client-side if needed.
 */
export const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

/**
 * Splits a long stream of text/memories into manageable chunks for vectorization.
 */
export const chunkText = (text: string, maxChunkSize = 1000, overlap = 200): string[] => {
  if (text.length <= maxChunkSize) return [text];
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    const end = Math.min(i + maxChunkSize, text.length);
    chunks.push(text.slice(i, end));
    i += maxChunkSize - overlap;
  }
  return chunks;
};

/**
 * Normalizes memory confidence/importance scores based on recency and interaction frequency.
 * Formula: score = baseImportance * (decayRate ^ hoursPassed)
 */
export const calculateMemoryDecay = (
  baseScore: number, 
  createdAt: string | Date, 
  decayRate = 0.99
): number => {
  const createdTime = new Date(createdAt).getTime();
  const now = Date.now();
  const hoursPassed = (now - createdTime) / (1000 * 60 * 60);
  return Number((baseScore * Math.pow(decayRate, hoursPassed)).toFixed(4));
};

/**
 * Formats data tags or topics into standardized metadata filters for vector store cross-referencing.
 */
export const cleanMetadataTags = (tags: string[] | string): string[] => {
  const rawTags = Array.isArray(tags) ? tags : tags.split(',');
  return rawTags
    .map(tag => tag.trim().toLowerCase().replace(/[^a-zA-Z0-9-_]/g, ''))
    .filter(tag => tag.length > 0);
};