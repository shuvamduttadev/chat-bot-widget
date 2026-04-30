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
    throw new Error("ChatBot.init requires `appId`.");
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

const ChatBot = {
  init(options = {}) {
    return mountWidget(options);
  },
};

window.ChatBot = ChatBot;
window.AISupportWidget = ChatBot;
