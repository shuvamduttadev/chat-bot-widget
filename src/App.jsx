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
    primary: "#ED4281",
    primaryDark: "#BE3567",
    accent: "#FCE1EB",
    surface: "#FFFFFF",
    surfaceAlt: "#FEF2F6",
    border: "#FACADC",
    text: "#1E293B",
    muted: "#747A85",
  },
  widget: {
    position: "bottom-right",
    width: 360,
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
  const url = apiBaseUrl ? `${apiBaseUrl}/get-app/${encodeURIComponent(appId)}` : `/get-app/${encodeURIComponent(appId)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load app configuration: ${response.status} ${response.statusText}`);
  }

  const payload = await response.json();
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
