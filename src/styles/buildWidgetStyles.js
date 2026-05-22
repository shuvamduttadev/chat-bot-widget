function buildCssVariables(ui, expanded) {
  const fontFamily = ui.font_family;
  return `
:host {
  --aisw-primary: ${ui.primary_color};
  --aisw-primary-dark: ${ui.primary_color_dark};
  --aisw-primary-light: ${ui.primary_color_light};
  --aisw-accent: ${ui.primary_color_light};
  --aisw-surface: ${ui.surface_color};
  --aisw-surface-alt: ${ui.primary_color_light};
  --aisw-border: ${ui.border_color};
  --aisw-border-dark: ${ui.border_color_dark};
  --aisw-text: ${ui.text_color};
  --aisw-text-dark: ${ui.text_color_dark};
  --aisw-text-muted: ${ui.text_color_light};
  --aisw-panel-width: ${ui.chat_window_width}px;
  --aisw-panel-height: ${ui.chat_window_height}px;
  --aisw-panel-expanded-width: ${expanded.width}px;
  --aisw-panel-expanded-height: ${expanded.height}px;
  --aisw-fab-size: ${ui.chat_button_size}px;
  --aisw-font-family: "${fontFamily}", system-ui, -apple-system, sans-serif;
  --aisw-font-size: ${ui.font_size}px;
}
`;
}

import { getExpandedDimensions } from '../lib/ui';

/** @param {object} ui — mount API `data.ui` */
export function buildWidgetStyles(ui) {
  if (!ui) return '';

  const expanded = getExpandedDimensions(ui);
  const c = {
    primary: ui.primary_color,
    primaryDark: ui.primary_color_dark,
    primaryLight: ui.primary_color_light,
    accent: ui.primary_color_light,
    surface: ui.surface_color,
    surfaceAlt: ui.primary_color_light,
    border: ui.border_color,
    borderDark: ui.border_color_dark,
    text: ui.text_color,
    textDark: ui.text_color_dark,
    muted: ui.text_color_light,
  };
  const widget = {
    width: ui.chat_window_width,
    height: ui.chat_window_height,
    expandedWidth: expanded.width,
    expandedHeight: expanded.height,
    buttonSize: ui.chat_button_size,
    fontFamily: ui.font_family,
    fontSize: ui.font_size,
  };

  const fontImport = `@import url("https://fonts.googleapis.com/css2?family=${encodeURIComponent(widget.fontFamily)}:wght@400;500;600;700;800&display=swap");`;

  return `
${fontImport}
:host { all: initial; }
${buildCssVariables(ui, expanded)}
.aisw, .aisw * { box-sizing: border-box; }
.aisw { font-family: var(--aisw-font-family); color: var(--aisw-text); font-size: var(--aisw-font-size); }

/* Global thin scrollbars (best-effort; OS settings may override) */
.aisw, .aisw * {
  scrollbar-width: thin; /* Firefox */
  scrollbar-color: rgba(0,0,0,0.28) transparent; /* Firefox */
}
.aisw::-webkit-scrollbar,
.aisw *::-webkit-scrollbar {
  width: 3px;
  height: 3px;
}
.aisw::-webkit-scrollbar-track,
.aisw *::-webkit-scrollbar-track { background: transparent; }
.aisw::-webkit-scrollbar-thumb,
.aisw *::-webkit-scrollbar-thumb {
  background: rgba(0,0,0,0.24);
  border-radius: 999px;
}

/* Scrollbars: thin, overlay-ish, show on hover */
.aisw-messages,
.aisw-home,
.aisw-message-list,
.aisw-attachments,
.aisw-codeblock pre,
.aisw-table-wrap {
  scrollbar-width: thin; /* Firefox (no layout shift) */
  scrollbar-color: transparent transparent; /* hidden thumb by default */
}
.aisw-messages::-webkit-scrollbar,
.aisw-home::-webkit-scrollbar,
.aisw-message-list::-webkit-scrollbar,
.aisw-attachments::-webkit-scrollbar,
.aisw-codeblock pre::-webkit-scrollbar,
.aisw-table-wrap::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}
.aisw-messages::-webkit-scrollbar-track,
.aisw-home::-webkit-scrollbar-track,
.aisw-message-list::-webkit-scrollbar-track,
.aisw-attachments::-webkit-scrollbar-track,
.aisw-codeblock pre::-webkit-scrollbar-track,
.aisw-table-wrap::-webkit-scrollbar-track {
  background: transparent;
}
.aisw-messages::-webkit-scrollbar-thumb,
.aisw-home::-webkit-scrollbar-thumb,
.aisw-message-list::-webkit-scrollbar-thumb,
.aisw-attachments::-webkit-scrollbar-thumb,
.aisw-codeblock pre::-webkit-scrollbar-thumb,
.aisw-table-wrap::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 999px;
}
.aisw-messages:hover::-webkit-scrollbar-thumb,
.aisw-home:hover::-webkit-scrollbar-thumb,
.aisw-message-list:hover::-webkit-scrollbar-thumb,
.aisw-attachments:hover::-webkit-scrollbar-thumb,
.aisw-codeblock pre:hover::-webkit-scrollbar-thumb,
.aisw-table-wrap:hover::-webkit-scrollbar-thumb {
  background: rgba(0,0,0,0.38);
}

.aisw-messages:hover,
.aisw-home:hover,
.aisw-message-list:hover,
.aisw-attachments:hover,
.aisw-codeblock pre:hover,
.aisw-table-wrap:hover {
  scrollbar-color: rgba(0,0,0,0.38) transparent; /* Firefox */
}

/* Panel */
.aisw-panel {
  width: var(--aisw-panel-width); max-width: 92vw; height: var(--aisw-panel-height); max-height: calc(100vh - 48px);
  background: ${c.surface}; border: none; border-radius: 24px;
  overflow: hidden; box-shadow: 0 10px 22px rgba(0,0,0,0.14);
  display: flex; flex-direction: column;
  transform-origin: bottom right;
  will-change: transform, opacity;
  transition:
    width 0.25s ease,
    height 0.25s ease,
    max-width 0.25s ease,
    max-height 0.25s ease,
    transform 180ms ease,
    opacity 180ms ease,
    box-shadow 180ms ease;
}
.aisw-panel--enter,
.aisw-panel--exit {
  opacity: 0;
  transform: translateY(14px) scale(0.985);
  pointer-events: none;
  box-shadow: 0 6px 14px rgba(0,0,0,0.10);
}
.aisw-panel--expanded {
  width: var(--aisw-panel-expanded-width);
  max-width: 94vw;
  height: var(--aisw-panel-expanded-height);
}
.aisw-panel--fullscreen {
  width: 100%;
  max-width: 100%;
  min-width: 100%;
  height: 100%;
  min-height: 100%;
  max-height: 100%;
  border-radius: 0;
}

/* Header */
.aisw-header {
  background: ${c.accent}; padding: 15px 15px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0;
}
.aisw-header--white {
  background: ${c.surface};
}
.aisw-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.aisw-brand { font-weight: 800; font-size: 22px; letter-spacing: -0.02em; }
.aisw-logo {
  width: auto;
  height: 30px;
  object-fit: contain;
  display: block;
}
.aisw-logo-placeholder {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: ${c.surfaceAlt};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${c.primary};
  font-weight: 700;
  text-transform: uppercase;
}
.aisw-header-title {
  font-size: 18px;
  font-weight: 700;
  color: ${c.text};
}
.aisw-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: transparent;
  color: ${c.text};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}
.aisw-back-btn:hover {
  opacity: 0.88;
}
.aisw-subtitle { color: ${c.muted}; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; }
.aisw-typing-inline { display: inline-flex; align-items: center; gap: 4px; color: ${c.muted}; font-size: 11px; }
.aisw-typing-bubble { display: inline-flex; align-items: center; gap: 4px; color: ${c.muted}; font-size: 12px; }
.aisw-typing-text   { font-size: 11px; }

/* Header helpers */
.aisw-header-actions {
  display: flex; align-items: center; gap: 6px; position: relative;
}
.aisw-menu-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.aisw-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  left: auto;
  background: #fff;
  border: none;
  border-radius: 12px;
  padding: 4px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.14);
  min-width: 120px;
  z-index: 10;
  transform-origin: top right;
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
  pointer-events: none;
  transition: opacity 140ms ease, transform 140ms ease;
}
.aisw-menu.is-open {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}
.aisw-menu.is-closed {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
  pointer-events: none;
}
.aisw-menu-item {
  width: 100%;
  text-align: left;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: ${c.text};
  font-size: 13px;
  padding: 10px 12px;
  cursor: pointer;
  transition: background 0.15s;
}
.aisw-menu-item:hover {
  background: ${c.surfaceAlt};
}

/* Typing dots */
.aisw-dot {
  width: 5px; height: 5px; border-radius: 50%; background: ${c.muted};
  display: inline-block; animation: aisw-bounce 1s ease-in-out infinite;
}
.aisw-dot:nth-child(2) { animation-delay: 0.15s; }
.aisw-dot:nth-child(3) { animation-delay: 0.30s; }

/* Messages */
.aisw-messages {
  flex: 1; overflow-y: auto; overflow-x: hidden; padding: 16px;
  display: flex; flex-direction: column; gap: 10px; background: ${c.surface};
}

/* Content */
.aisw-content {
  flex: 1;
  overflow: hidden;
  background: ${c.surface};
  display: flex;
  flex-direction: column;
}

/* Home */
.aisw-home {
  padding: 20px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1;
  overflow-y: auto;
}
.aisw-home-hero {
  padding: 6px 4px 2px;
}
.aisw-home-title {
  font-size: 24px;
  font-weight: 400;
  line-height: 1.05;
  color: ${c.text};
}
.aisw-home-subtitle {
  margin-top: 6px;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.15;
  color: ${c.text};
}

.aisw-home-prompt {
  width: 100%;
  border: none;
  // background: ${c.surface};
  background: #fff;
  border-radius: 15px;
  padding: 14px 14px 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0,0,0,0.10);
  transition: transform 0.15s, box-shadow 0.15s;
  margin-top: 10px;
}
.aisw-home-prompt:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 10px rgba(0,0,0,0.12);
}
.aisw-home-prompt-placeholder {
  color: ${c.muted};
  font-size: 14px;
  font-weight: 400;
}
.aisw-home-prompt-action {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: ${c.primary};
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 8px rgba(0,0,0,0.14);
}

.aisw-card {
  border: none;
  background: ${c.surface};
  border-radius: 14px;
  padding: 14px 14px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.aisw-card--stack {
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
}
.aisw-card--primary {
  background: #fff;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
}
.aisw-card--primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(0,0,0,0.08);
}
.aisw-card-text { display: flex; flex-direction: column; gap: 4px; text-align: left; }
.aisw-card-title { font-size: 15px; font-weight: 700; color: ${c.text}; }
.aisw-card-subtitle { font-size: 13px; color: ${c.muted}; }
.aisw-card-icon {
  width: 34px; height: 34px; border-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center;
  background: ${c.surfaceAlt};
  color: ${c.primary};
  flex-shrink: 0;
}

/* Messages page */
.aisw-messages-page {
  padding: 16px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1;
  overflow-y: auto;
  background: ${c.surface};
}
.aisw-searchbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255,255,255,0.75);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 10px 18px rgba(0,0,0,0.06);
}
.aisw-searchbar-icon { color: ${c.muted}; flex-shrink: 0; }
.aisw-searchbar-input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: ${c.text};
  font-size: 14px;
  font-weight: 600;
}
.aisw-searchbar-input::placeholder { color: ${c.muted}; font-weight: 600; }

.aisw-message-list { display: flex; flex-direction: column; gap: 10px; padding: 0 0 10px; }
.aisw-message-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 12px;
  border: none;
  border-radius: 15px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0,0,0,0.07);
  transition: box-shadow 0.15s, transform 0.15s;
}
.aisw-message-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 10px rgba(0,0,0,0.09);
}
.aisw-message-item:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px rgba(0,0,0,0.05), 0 6px 10px rgba(0,0,0,0.09);
}
.aisw-message-avatar-wrap {
  position: relative;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
}
.aisw-message-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${c.primary}, ${c.primaryDark});
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  font-size: 13px;
  letter-spacing: 0.02em;
}
.aisw-message-unread-dot {
  position: absolute;
  width: 7px;
  height: 7px;
  left: 2px;
  bottom: 2px;
  border-radius: 50%;
  background: #ef4444;
  box-shadow: 0 0 0 1px #fff;
}
.aisw-message-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.aisw-message-title { font-size: 13px; font-weight: 600; color: ${c.text}; line-height: 1.2; }
.aisw-message-text { font-size: 12px; color: ${c.muted}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.aisw-message-right { display: inline-flex; align-items: center; gap: 10px; flex-shrink: 0; }
.aisw-message-time { font-size: 12px; font-weight: 700; color: ${c.muted}; }
.aisw-message-item .aisw-session-arrow { color: #c2c7d0; }

.aisw-search {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid ${c.border};
  background: ${c.surfaceAlt};
  border-radius: 12px;
  padding: 10px 12px;
  color: ${c.muted};
  width: 100%;
}
.aisw-search-input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  font-size: 14px;
  color: ${c.text};
}

.aisw-session-list { margin-top: 10px; display: flex; flex-direction: column; }
.aisw-session-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 2px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: ${c.text};
  border-radius: 10px;
  transition: background 0.15s;
}
.aisw-session-item:hover { background: ${c.surfaceAlt}; }
.aisw-session-title { font-size: 13px; font-weight: 600; text-align: left; }
.aisw-session-arrow { color: ${c.primary}; }
.aisw-session-empty { padding: 10px 2px; font-size: 13px; color: ${c.muted}; }

/* Help */
.aisw-help { padding: 20px 18px; flex: 1; overflow-y: auto; }
.aisw-help-title { font-size: 18px; font-weight: 800; margin-bottom: 6px; }
.aisw-help-text { font-size: 14px; color: ${c.muted}; }

/* Chat meta */
.aisw-chat { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.aisw-chat-meta { padding: 12px 16px 0; }
.aisw-chat-title { font-size: 12px; color: ${c.muted}; text-transform: uppercase; letter-spacing: 0.08em; }
.aisw-chat-session { margin-top: 4px; font-size: 12px; color: ${c.muted}; }

/* Connection status banner */
.aisw-connection-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  flex-shrink: 0;
  animation: aisw-banner-in 0.25s ease;
}
.aisw-connection-banner--connecting {
  background: #fef9c3;
  color: #854d0e;
}
.aisw-connection-banner--connected {
  background: #dcfce7;
  color: #166534;
}
.aisw-connection-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.aisw-connection-banner--connecting .aisw-connection-dot {
  background: #ca8a04;
  animation: aisw-pulse 1.2s ease-in-out infinite;
}
.aisw-connection-banner--connected .aisw-connection-dot {
  background: #22c55e;
}
@keyframes aisw-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.75); }
}
@keyframes aisw-banner-in {
  from { opacity: 0; max-height: 0; padding-top: 0; padding-bottom: 0; }
  to   { opacity: 1; max-height: 40px; }
}

/* Bottom nav */
.aisw-bottom-nav {
  border: 0px;
  background: ${c.surface};
  padding: 8px 10px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 10px;
  flex-shrink: 0;
}
.aisw-nav-btn {
  border: none;
  background: transparent;
  color: ${c.muted};
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  padding: 8px 10px;
  border-radius: 12px;
  transition: background 0.15s, color 0.15s;
}
.aisw-nav-btn.is-active {
  color: ${c.primary};
  background: transparent;
}
.aisw-nav-btn:hover { background: transparent; }

/* Bubbles */
.aisw-bubble {
  padding: 10px 14px; border-radius: 14px; font-size: 14px; line-height: 1.5;
  max-width: 100%; word-break: break-word;
}
.aisw-bubble.assistant {
  color: ${c.text}; align-self: stretch; width: 100%;
}
.aisw-bubble.user {
  background: ${c.primary}; color: #ffffff;
  border-top-right-radius: 4px; align-self: flex-end;
  width: fit-content; max-width: 85%;
}
/* User bubble with only files (no text) — transparent so chips float */
.aisw-bubble.user:has(.aisw-file-chips):not(:has(span)) {
  background: transparent; padding: 4px 0;
}

.aisw-bubble-actions {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding-left: 2px;
}
.aisw-bubble.assistant .aisw-bubble-actions {
  justify-content: flex-start;
}
.aisw-bubble-action {
  width: 30px;
  height: 30px;
  border: 1px solid transparent;
  background: transparent;
  color: ${c.muted};
  border-radius: 10px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}
.aisw-bubble-action:hover:not(:disabled) {
  background: ${c.surfaceAlt};
  color: ${c.text};
  border-color: ${c.border};
}
.aisw-bubble-action:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.aisw-bubble-action[aria-pressed="true"] {
  background: ${c.surfaceAlt};
  color: ${c.primary};
  border-color: ${c.border};
}
.aisw-bubble-action--copy[data-copied="true"] {
  background: ${c.surfaceAlt};
  color: ${c.primary};
  border-color: ${c.border};
}

/* File chips inside chat bubbles */
.aisw-file-chips {
  display: flex; flex-direction: column; gap: 6px; align-items: flex-end; margin-bottom: 0;
}
.aisw-file-chips--with-text { margin-bottom: 8px; }

.aisw-attach-chip {
  display: flex; align-items: center; gap: 8px;
  background: rgba(255,255,255,0.18); border: 1px solid rgba(255,255,255,0.3);
  border-radius: 10px; padding: 6px 10px; max-width: 240px; width: 100%;
}
/* Override for assistant side (file chips shown there too if ever needed) */
.aisw-bubble.assistant .aisw-attach-chip {
  background: ${c.surfaceAlt}; border-color: ${c.border};
}
.aisw-attach-img {
  width: 44px; height: 44px; border-radius: 6px; object-fit: cover;
  border: 1px solid rgba(255,255,255,0.3); flex-shrink: 0;
}
.aisw-attach-icon {
  width: 40px; height: 40px; border-radius: 6px;
  background: rgba(255,255,255,0.25);
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 700; color: #fff; flex-shrink: 0;
}
.aisw-attach-info { display: flex; flex-direction: column; gap: 2px; overflow: hidden; flex: 1; }
.aisw-attach-name { font-size: 12px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.aisw-attach-size { font-size: 11px; color: rgba(255,255,255,0.75); }

/* Markdown */
.aisw-markdown { display: block; }
.aisw-markdown > *:first-child { margin-top: 0; }
.aisw-markdown > *:last-child  { margin-bottom: 0; }
.aisw-markdown p { margin: 0 0 8px; }
.aisw-markdown p:last-child { margin-bottom: 0; }
.aisw-markdown ul, .aisw-markdown ol { margin: 0 0 8px 18px; padding: 0; }
.aisw-markdown li { margin-bottom: 4px; }
.aisw-markdown h1,.aisw-markdown h2,.aisw-markdown h3 { margin: 10px 0 5px; font-weight: 700; line-height: 1.3; }
.aisw-markdown h1 { font-size: 17px; } .aisw-markdown h2 { font-size: 15px; } .aisw-markdown h3 { font-size: 14px; }
.aisw-markdown blockquote { border-left: 3px solid ${c.border}; margin: 0 0 8px; padding: 4px 12px; color: ${c.muted}; }
.aisw-markdown a { color: ${c.primary}; text-decoration: underline; }
.aisw-streaming-tail { white-space: pre-wrap; font-family: inherit; }

/* Inline code */
.aisw-markdown :not(pre) > code {
  background: ${c.surfaceAlt}; color: ${c.text};
  padding: 2px 6px; border-radius: 6px;
  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 12px;
}

/* Code block */
.aisw-codeblock { border: 1px solid ${c.border}; border-radius: 12px; overflow: hidden; background: #0f1117; margin: 6px 0; }
.aisw-codebar {
  display: flex; justify-content: space-between; align-items: center;
  padding: 7px 12px; background: #1a1d27;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em;
}
.aisw-codelang { color: #cdd6f4; font-family: "JetBrains Mono", ui-monospace, monospace; }
.aisw-copy {
  border: 1px solid rgba(255,255,255,0.25); background: transparent; color: #fff;
  border-radius: 999px; padding: 3px 9px; font-size: 11px; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  transition: border-color 0.18s, color 0.18s;
}
.aisw-copy:hover { border-color: rgba(255,255,255,0.55); }
.aisw-copy[data-copied="true"] { border-color: #7dd3fc; color: #7dd3fc; }
.aisw-codeblock pre { margin: 0; padding: 12px; overflow-x: auto; }
.aisw-codeblock code {
  display: block; white-space: pre;
  font-family: "JetBrains Mono","Fira Code",ui-monospace,monospace;
  font-size: 12px; line-height: 1.65;
  color: #e1e8ff;
}

/* highlight.js One Dark */
.hljs-keyword,.hljs-selector-tag,.hljs-tag { color: #c678dd; }
.hljs-string,.hljs-attr,.hljs-attribute    { color: #98c379; }
.hljs-number,.hljs-literal                 { color: #d19a66; }
.hljs-comment,.hljs-quote { color: #5c6370; font-style: italic; }
.hljs-title,.hljs-name,.hljs-selector-id,.hljs-selector-class { color: #61afef; }
.hljs-built_in,.hljs-builtin-name          { color: #e6c07b; }
.hljs-variable,.hljs-template-variable     { color: #e06c75; }
.hljs-type,.hljs-class .hljs-title         { color: #e5c07b; }
.hljs-symbol,.hljs-bullet,.hljs-link       { color: #56b6c2; }
.hljs-params,.hljs-punctuation,.hljs-meta  { color: #abb2bf; }
.hljs-operator                             { color: #56b6c2; }
.hljs-deletion { color: #e06c75; } .hljs-addition { color: #98c379; }
.hljs-emphasis { font-style: italic; } .hljs-strong { font-weight: bold; }

/* Table */
.aisw-table-wrap { width: 100%; overflow-x: auto; margin: 8px 0; }
.aisw-markdown table { width: 100%; border-collapse: collapse; font-size: 13px; }
.aisw-markdown thead { background: ${c.surfaceAlt}; }
.aisw-markdown th,.aisw-markdown td { border: 1px solid ${c.border}; padding: 7px 10px; text-align: left; }

/* Input area */
.aisw-input { padding: 12px 14px 14px; background: ${c.surface}; flex-shrink: 0; }
.aisw-input-shell {
  border: 1px solid ${c.border}; border-radius: 18px; padding: 10px 12px 8px;
  display: flex; flex-direction: column; gap: 8px; background: #fff;
  transition: border-color 0.2s;
}
.aisw-input-shell:focus-within { border-color: ${c.primary}; }

/* Pending attachment strip */
.aisw-attachments { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px 2px 2px; max-height: 130px; overflow-y: auto; }
.aisw-attachment {
  display: grid; grid-template-columns: 40px 1fr 24px; align-items: center; gap: 8px;
  background: ${c.surfaceAlt}; border: 1px solid ${c.border}; border-radius: 12px;
  padding: 6px 8px; width: 100%;
}
.aisw-attachment-thumb { width: 40px; height: 40px; border-radius: 6px; object-fit: cover; border: 1px solid ${c.border}; }
.aisw-attachment-icon {
  width: 40px; height: 40px; border-radius: 6px; background: #fff; border: 1px solid ${c.border};
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 10px; font-weight: 700; color: ${c.muted}; text-transform: uppercase;
}
.aisw-attachment-meta { display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
.aisw-attachment-name { font-size: 12px; font-weight: 600; color: ${c.text}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.aisw-attachment-size { font-size: 11px; color: ${c.muted}; }
.aisw-attachment-remove {
  width: 24px; height: 24px; border-radius: 50%; border: none; background: #fff; color: ${c.muted};
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.aisw-attachment-remove:hover { background: ${c.primary}; color: #fff; }

.aisw-file-input { display: none; }

/* Textarea */
.aisw-textarea {
  width: 100%; border: none; outline: none; background: transparent; resize: none;
  font-family: inherit; font-size: 14px; color: ${c.text};
  padding: 0 2px; line-height: 20px; min-height: 20px; max-height: 120px;
  overflow-y: hidden; display: block;
}
.aisw-textarea::placeholder { color: ${c.muted}; }

/* Toolbar */
.aisw-input-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.aisw-tools     { display: flex; align-items: center; gap: 8px; }
.aisw-tool-spacer { width: 1px; height: 1px; }
.aisw-actions   { display: flex; align-items: center; gap: 6px; margin-left: auto; }

/* Buttons */
.aisw-icon {
  width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center;
  border: none; background: #f1f3f6; color: #6b7280; padding: 0; cursor: pointer;
  border-radius: 50%; transition: background 0.15s;
}
.aisw-icon:hover:not(:disabled) { background: #e4e6ea; }
.aisw-icon:disabled { opacity: 0.5; cursor: not-allowed; }
.aisw-back-btn {
  width: 34px; height: 34px;
  padding: 0;
  border-radius: 50%;
  border: none;
  background: #f1f3f6;
  color: #6b7280;
}
.aisw-back-btn:hover { background: #e4e6ea; }
.aisw-send-btn { background: ${c.primary}; color: #fff; }
.aisw-send-btn:hover:not(:disabled) { background: ${c.primaryDark}; }

/* Spinner */
.aisw-spinner { width: 15px; height: 15px; border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff; border-radius: 50%; animation: aisw-spin 0.8s linear infinite; }

/* Launcher (FAB + tooltip pill) */
.aisw-launcher {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 14px;
}
.aisw[dir="rtl"] .aisw-launcher {
  align-items: flex-start;
}
.aisw-launcher-tooltip {
  display: inline-block;
  max-width: min(320px, 85vw);
  padding: 14px 22px;
  border-radius: 999px;
  background: #f1f3f5;
  color: #111827;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.35;
  text-align: center;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
  animation: aisw-tooltip-in 0.35s ease;
}
.aisw-launcher-tooltip--error {
  background: #fef2f2;
  color: #991b1b;
}
@keyframes aisw-tooltip-in {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* FAB */
.aisw-fab {
  width: var(--aisw-fab-size); height: var(--aisw-fab-size); border-radius: 50%; border: none;
  background: linear-gradient(135deg, ${c.primary}, ${c.primaryDark});
  color: #fff; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 10px 20px rgba(0,0,0,0.16); transition: transform 0.15s, box-shadow 0.15s;
}
.aisw-fab:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(0,0,0,0.18); }
.aisw-fab--error-retry {
  background: linear-gradient(135deg, #ef4444, #b91c1c);
}
.aisw-fab--error-retry:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(239,68,68,0.35);
}

@media (max-width: 640px) {
  .aisw-panel {
    width: 100vw;
    max-width: 100vw;
    height: 100vh;
    min-height: 100vh;
    max-height: 100vh;
    border-radius: 0;
    position: fixed;
    inset: 0;
    margin: 0;
    z-index: 9999;
  }
  .aisw-panel--expanded,
  .aisw-panel--fullscreen {
    width: 100%;
    max-width: 100%;
    height: 100%;
    min-height: 100%;
    max-height: 100%;
  }
  .aisw-menu {
    right: 0;
  }
}

/* Keyframes */
@keyframes aisw-bounce {
  0%,100% { transform: translateY(0); opacity: 0.5; }
  50%     { transform: translateY(-4px); opacity: 1; }
}
@keyframes aisw-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`;
}

