/**
 * Cookie utilities for widget token management.
 *
 * The backend sets the token as a browser cookie named "widget_token"
 * via Set-Cookie on the register response. We read that same cookie to
 * decide Flow 1 vs Flow 2 on boot.
 *
 * All fetch() calls use credentials: 'include' so the browser sends
 * the widget_token cookie automatically on every request.
 */

const WIDGET_TOKEN_COOKIE = "widget_token";

/**
 * Read a cookie by name from document.cookie.
 */
export function getCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

/**
 * Manually set a cookie (used as a fallback if the backend does not
 * send Set-Cookie but returns the token in the response body).
 */
export function setCookie(name, value, expiresAt) {
  if (typeof document === "undefined") return;
  const hostname = window.location.hostname;
  let cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=None`;
  if (expiresAt) {
    cookie += `; expires=${new Date(expiresAt * 1000).toUTCString()}`;
  }
  if (hostname === "localhost" || hostname === "127.0.0.1" || window.location.protocol === "https:") {
    cookie += "; Secure";
  }
  document.cookie = cookie;
}

/**
 * Delete a cookie by name.
 */
export function deleteCookie(name) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

// ── Convenience wrappers using the backend's cookie name ──────────────────

/** Read the widget_token the backend set via Set-Cookie. */
export function getWidgetToken() {
  return getCookie(WIDGET_TOKEN_COOKIE);
}

/**
 * Manually persist the widget_token from the register response body.
 * This is a fallback — normally the backend sets it via Set-Cookie.
 */
export function saveWidgetToken(token, expiresAt) {
  setCookie(WIDGET_TOKEN_COOKIE, token, expiresAt);
}

/** Clear the widget_token cookie. */
export function clearWidgetToken() {
  deleteCookie(WIDGET_TOKEN_COOKIE);
}
