import { STORAGE_KEYS } from '../config/constants';

/**
 * Read a cookie by name from document.cookie
 */
export function getCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

/**
 * Manually set a cookie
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
 * Delete a cookie by name
 */
export function deleteCookie(name) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

// Widget token convenience functions

/** Read the widget_token the backend set via Set-Cookie */
export function getWidgetToken() {
  return getCookie(STORAGE_KEYS.WIDGET_TOKEN);
}

/**
 * Manually persist the widget_token from the register response body
 * This is a fallback — normally the backend sets it via Set-Cookie
 */
export function saveWidgetToken(token, expiresAt) {
  setCookie(STORAGE_KEYS.WIDGET_TOKEN, token, expiresAt);
}

/** Clear the widget_token cookie */
export function clearWidgetToken() {
  deleteCookie(STORAGE_KEYS.WIDGET_TOKEN);
}
