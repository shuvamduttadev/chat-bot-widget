import React, { useEffect, useMemo, useState } from "react";
import Widget from "./Widget2";
import { WidgetUiProvider } from "./contexts/WidgetUiContext";
import { buildWidgetStyles } from "./utils/widgetStyles";
const env = import.meta.env;

const baseConfig = {
  appId: env.VITE_APP_ID || "demo-app",
  endpoint: env.VITE_ENDPOINT || "http://localhost:8000",
  title: env.VITE_TITLE || "Vicky S",
  subtitle: env.VITE_SUBTITLE || "Support Specialist",
  greeting: env.VITE_GREETING || "Hello! How can I help you today?",
  logo: env.VITE_LOGO || "https://www.codesfolio.com/_next/image?url=%2Fimages%2Fcodesfolio-logo.png&w=128&q=75",
  colors: {
    primary: env.VITE_COLOR_PRIMARY || "#B86B4B",
    primaryDark: env.VITE_COLOR_PRIMARY_DARK || "#8F4E36",
    accent: env.VITE_COLOR_ACCENT || "#FCE8DE",
    surface: env.VITE_COLOR_SURFACE || "#FFFFFF",
    surfaceAlt: env.VITE_COLOR_SURFACE_ALT || "#FFF6F0",
    border: env.VITE_COLOR_BORDER || "#E6C9BC",
    text: env.VITE_COLOR_TEXT || "#3B2F2A",
    muted: env.VITE_COLOR_MUTED || "#7A6C65",
  },
};

function mergeConfig(base, incoming) {
  const next = { ...base, ...(incoming || {}) };
  next.colors = { ...(base?.colors || {}), ...(incoming?.colors || {}) };
  return next;
}

export default function App() {
  const [config, setConfig] = useState(baseConfig);

  useEffect(() => {
    const handle = (event) => {
      const data = event?.data;
      if (!data || typeof data !== "object") return;
      if (data.type !== "AISW_INIT") return;
      if (!data.config || typeof data.config !== "object") return;
      setConfig((prev) => mergeConfig(prev, data.config));
    };
    window.addEventListener("message", handle);
    // Let parent know we can receive config
    try {
      window.parent?.postMessage({ type: "AISW_READY" }, "*");
    } catch {
      // ignore
    }
    return () => window.removeEventListener("message", handle);
  }, []);

  const styles = useMemo(() => buildWidgetStyles(config), [config]);
  useEffect(() => {
    const styleId = "aisw-styles";
    let el = document.getElementById(styleId);
    if (!el) {
      el = document.createElement("style");
      el.id = styleId;
      document.head.appendChild(el);
    }
    el.textContent = styles;
  }, [styles]);

  return (
    <WidgetUiProvider config={config}>
      <Widget />
    </WidgetUiProvider>
  );
}
