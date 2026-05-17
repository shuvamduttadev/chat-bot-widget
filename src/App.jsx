import React, { useEffect, useMemo, useState } from "react";
import Widget from "./Widget2";
import { WidgetUiProvider } from "./contexts/WidgetUiContext";
import { buildWidgetStyles } from "./utils/widgetStyles";

const apiBaseUrl = (import.meta.env.VITE_ENDPOINT || "").replace(/\/$/, "");


const defaultConfig = {
  appId: "",
  endpoint: "",
  title: "",
  subtitle: "",
  logo: "https://img.magnific.com/premium-vector/blue-social-media-logo_197792-1759.jpg?semt=ais_hybrid&w=740&q=80",
  greeting: "",
  colors: {
    primary: "#2563EB",
    primaryDark: "#1D4ED8",
    accent: "#DBEAFE",
    surface: "#FFF9F5",
    surfaceAlt: "#EFF6FF",
    border: "#BFDBFE",
    text: "#1E293B",
    muted: "#64748B",
  },
  widget: {
    position: "bottom-right",
    width: 370,
    height: 740,
    expandedWidth: 580,
    expandedHeight: 820,
    autoOpen: false,
    autoOpenDelayMs: 0,
  },
  features: {
    showExpandButton: true,
    showChatMenuButton: true,
    chatMenuOptions: [],
    showCopyButton: true,
    showFeedbackButtons: true,
    showAttachmentButton: true,
    showMicButton: true,
  },
};

async function fetchAppConfiguration(appId) {
  const url = `${apiBaseUrl}/chatbot/widgets/${(appId)}/config`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load app configuration: ${response.status} ${response.statusText}`);
  }

  let payload = await response.json();
  console.log("Fetched app configuration:", payload);
  payload = payload.data || {};
  return {
    ...defaultConfig,
    ...payload,
    colors: { ...defaultConfig.colors, ...(payload.colors || {}) },
    widget: { ...defaultConfig.widget, ...(payload.widget || {}) },
    features: { ...defaultConfig.features, ...(payload.features || {}) },
  };
}


export default function App({ initialOptions = {}, styleContainer = null }) {
  const requestedAppId = String(initialOptions.appId || "");
  const [config, setConfig] = useState(defaultConfig);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!requestedAppId) {
      setIsLoading(false);
      return undefined;
    }
    let active = true;
    fetchAppConfiguration(requestedAppId)
      .then((nextConfig) => {
        if (!active) return;
        const merged = {
          ...nextConfig,
          widget: { ...nextConfig.widget, ...(initialOptions.widget || {}) },
        };
        setConfig(merged);
        setIsLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        console.error("Failed to load app configuration:", error);
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [requestedAppId, initialOptions.widget]);

  const styles = useMemo(() => buildWidgetStyles(config), [config]);
  useEffect(() => {
    if (isLoading) return;
    const styleId = "aisw-styles";
    const target = styleContainer || document.head;
    let el = target.querySelector ? target.querySelector(`#${styleId}`) : null;
    if (!el) {
      el = document.createElement("style");
      el.id = styleId;
      target.appendChild(el);
    }
    el.textContent = styles;
  }, [styles, styleContainer, isLoading]);

  if (isLoading) {
    return null;
  }

  return (
    <WidgetUiProvider config={config}>
      <Widget />
    </WidgetUiProvider>
  );
}
