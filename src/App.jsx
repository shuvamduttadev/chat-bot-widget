import React, { useEffect, useMemo, useState } from "react";
import Widget from "./Widget2";
import { WidgetUiProvider } from "./contexts/WidgetUiContext";
import { buildWidgetStyles } from "./utils/widgetStyles";
import { fetchAppConfiguration, normalizeAppConfiguration } from "./utils/configuration";

const env = import.meta.env;

function requiredEnv(name) {
  const value = env[name];
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new Error(`Missing required env: ${name}`);
  }
  return String(value);
}

function parseBool(value) {
  return String(value).toLowerCase() === "true";
}

function parseNumber(value, name) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid numeric env ${name}: ${value}`);
  }
  return parsed;
}

// const appConfigs = {
//   "f47ac10b-58cc-4372-a567-0e02b2c3d479": {
//     "appId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
//     "title": "Vicky S",
//     "subtitle": "Support Specialist",
//     "logo": "https://www.codesfolio.com/_next/image?url=%2Fimages%2Fcodesfolio-logo.png&w=128&q=75",
//     "greeting": "Hello! How can I help you today?",
//     "theme": {
//       "primaryColor": "#ED4281",
//       "textColor": "#1E293B"
//     },
//     "widget": {
//       "position": "bottom-right",
//       "width": 420,
//       "height": 720,
//       "expandedWidth": 580,
//       "expandedHeight": 820,
//       "autoOpen": true,
//       "autoOpenDelayMs": 1200
//     },
//     "features": {
//       "showExpandButton": true,
//       "showChatMenuButton": true,
//       "chatMenuOptions": [
//         "clear",
//         "delete",
//         "share"
//       ],
//       "showCopyButton": true,
//       "showFeedbackButtons": true,
//       "showAttachmentButton": true,
//       "showMicButton": true
//     }
//   }
// }

// console.log("Loaded app configs:", appConfigs["f47ac10b-58cc-4372-a567-0e02b2c3d479"]);

const envDefaults = {
  appId: requiredEnv("VITE_APP_ID"),
  endpoint: requiredEnv("VITE_ENDPOINT"),
  title: requiredEnv("VITE_TITLE"),
  subtitle: requiredEnv("VITE_SUBTITLE"),
  greeting: requiredEnv("VITE_GREETING"),
  logo: requiredEnv("VITE_LOGO"),
  theme: {
    primaryColor: requiredEnv("VITE_THEME_PRIMARY_COLOR"),
    textColor: requiredEnv("VITE_THEME_TEXT_COLOR"),
  },
  widget: {
    position: requiredEnv("VITE_WIDGET_POSITION"),
    width: parseNumber(requiredEnv("VITE_WIDGET_WIDTH"), "VITE_WIDGET_WIDTH"),
    height: parseNumber(requiredEnv("VITE_WIDGET_HEIGHT"), "VITE_WIDGET_HEIGHT"),
    expandedWidth: parseNumber(requiredEnv("VITE_WIDGET_EXPANDED_WIDTH"), "VITE_WIDGET_EXPANDED_WIDTH"),
    expandedHeight: parseNumber(requiredEnv("VITE_WIDGET_EXPANDED_HEIGHT"), "VITE_WIDGET_EXPANDED_HEIGHT"),
    autoOpen: parseBool(requiredEnv("VITE_WIDGET_AUTO_OPEN")),
    autoOpenDelayMs: parseNumber(requiredEnv("VITE_WIDGET_AUTO_OPEN_DELAY_MS"), "VITE_WIDGET_AUTO_OPEN_DELAY_MS"),
  },
  features: {
    showExpandButton: parseBool(requiredEnv("VITE_FEATURE_SHOW_EXPAND_BUTTON")),
    showChatMenuButton: parseBool(requiredEnv("VITE_FEATURE_SHOW_CHAT_MENU_BUTTON")),
    chatMenuOptions: requiredEnv("VITE_FEATURE_CHAT_MENU_OPTIONS").split(",").map((item) => item.trim()).filter(Boolean),
    showCopyButton: parseBool(requiredEnv("VITE_FEATURE_SHOW_COPY_BUTTON")),
    showFeedbackButtons: parseBool(requiredEnv("VITE_FEATURE_SHOW_FEEDBACK_BUTTONS")),
    showAttachmentButton: parseBool(requiredEnv("VITE_FEATURE_SHOW_ATTACHMENT_BUTTON")),
    showMicButton: parseBool(requiredEnv("VITE_FEATURE_SHOW_MIC_BUTTON")),
  },
};



export default function App({ initialOptions = {}, styleContainer = null }) {
  // console.log("Initial options:", initialOptions);
  // console.log("Style container:", styleContainer);  
  const requestedAppId = String(initialOptions.appId || envDefaults.appId);
  const [config, setConfig] = useState(() => normalizeAppConfiguration({}, envDefaults));

  useEffect(() => {
    let active = true;
    fetchAppConfiguration(requestedAppId, envDefaults).then((nextConfig) => {
      if (!active) return;
      const merged = {
        ...nextConfig,
        widget: { ...nextConfig.widget, ...(initialOptions.widget || {}) },
      };
      setConfig(merged);
    });
    return () => {
      active = false;
    };
  }, [requestedAppId, initialOptions.widget]);

  const styles = useMemo(() => buildWidgetStyles(config), [config]);
  useEffect(() => {
    const styleId = "aisw-styles";
    const target = styleContainer || document.head;
    let el = target.querySelector ? target.querySelector(`#${styleId}`) : null;
    if (!el) {
      el = document.createElement("style");
      el.id = styleId;
      target.appendChild(el);
    }
    el.textContent = styles;
  }, [styles, styleContainer]);

  return (
    <WidgetUiProvider config={config}>
      <Widget />
    </WidgetUiProvider>
  );
}
