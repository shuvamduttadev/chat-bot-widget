/**
 * Copy text to clipboard using modern API with fallback
 */
export function execCommandCopy(text) {
  const el = Object.assign(document.createElement("textarea"), { value: text });
  el.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
  document.body.appendChild(el);
  el.focus();
  el.select();
  try {
    document.execCommand("copy");
  } catch (_) {
    // ignore
  }
  document.body.removeChild(el);
}

/**
 * Copy text to clipboard
 * Uses navigator.clipboard API with fallback to execCommand
 */
export function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => execCommandCopy(text));
  }
  execCommandCopy(text);
  return Promise.resolve();
}
