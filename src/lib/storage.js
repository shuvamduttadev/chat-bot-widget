import { STORAGE_KEYS } from '../config/constants';

/**
 * Generate a unique session ID
 */
export function createSessionId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Load stored sessions from localStorage
 */
export function loadStoredSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch (_) {
    return [];
  }
}

/**
 * Save sessions to localStorage
 */
export function saveStoredSessions(ids) {
  try {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(ids));
  } catch (_) {
    // ignore
  }
}

/**
 * Load active session ID from localStorage
 */
export function loadActiveSessionId() {
  try {
    const id = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION);
    return typeof id === "string" && id.trim() ? id : "";
  } catch (_) {
    return "";
  }
}

/**
 * Save active session ID to localStorage
 */
export function saveActiveSessionId(id) {
  try {
    if (id) localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, id);
    else localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
  } catch (_) {
    // ignore
  }
}
