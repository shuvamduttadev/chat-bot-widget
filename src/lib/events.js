/**
 * Emit a widget event to both window and document
 */
export function emitWidgetEvent(type, detail) {
  try {
    window.dispatchEvent(new CustomEvent(type, { detail }));
  } catch (_) {
    // ignore
  }
  try {
    document.dispatchEvent(new CustomEvent(type, { detail }));
  } catch (_) {
    // ignore
  }
}
