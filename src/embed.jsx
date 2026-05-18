import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

const DEFAULTS = {
  appId: "",
  position: "bottom-right",
};

function merge(target, source) {
  const out = { ...target };
  Object.keys(source || {}).forEach((key) => {
    if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
      out[key] = merge(target[key] || {}, source[key]);
    } else {
      out[key] = source[key];
    }
  });
  return out;
}

function positionStyles(pos) {
  const base = "position: fixed; z-index: 9999;";
  switch (pos) {
    case "top-left":
      return `${base} top: 24px; left: 24px;`;
    case "top-right":
      return `${base} top: 24px; right: 24px;`;
    case "bottom-left":
      return `${base} bottom: 24px; left: 24px;`;
    default:
      return `${base} bottom: 24px; right: 24px;`;
  }
}

function mountWidget(options) {
  const config = merge(DEFAULTS, options || {});
  if (!config.appId) {
    console.error("[ChatBot] `appId` is required. Pass it via ChatBot.init({ appId: '...' }) or window.ChatWidgetConfig = { appId: '...' }");
    return null;
  }

  // Prevent mounting twice on the same page
  if (document.getElementById("chat-bot-root")) {
    console.warn("[ChatBot] Widget already mounted. Ignoring duplicate init.");
    return null;
  }

  const host = document.createElement("div");
  host.id = "chat-bot-root";
  host.style.cssText = positionStyles(config.position);
  document.body.appendChild(host);

  const shadow = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  const appRoot = document.createElement("div");
  shadow.appendChild(appRoot);
  const root = createRoot(appRoot);
  root.render(<App initialOptions={config} styleContainer={shadow} />);

  return {
    host,
    shadow,
    destroy() {
      root.unmount();
      host.remove();
    },
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
const ChatBot = {
  init(options = {}) {
    return mountWidget(options);
  },
};

window.ChatBot = ChatBot;
window.AISupportWidget = ChatBot;

// ---------------------------------------------------------------------------
// Flow 1 & 2 — Auto-init from window.ChatWidgetConfig
//
// Host websites can simply set:
//   window.ChatWidgetConfig = { appId: "your-chatbot-uuid" };
// before loading this script, and the widget will boot automatically without
// needing to call ChatBot.init() manually.
// ---------------------------------------------------------------------------
function autoInit() {
  const cfg = window.ChatWidgetConfig;
  if (!cfg || typeof cfg !== "object") return; // no auto-config present
  if (!cfg.appId) {
    console.warn("[ChatBot] window.ChatWidgetConfig found but missing `appId`. Widget not mounted.");
    return;
  }
  mountWidget(cfg);
}

// Run after DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", autoInit);
} else {
  autoInit();
}
