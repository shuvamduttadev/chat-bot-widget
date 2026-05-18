import React, { useEffect, useMemo, useState } from "react";
import Widget from "./Widget2";
import { WidgetUiProvider } from "./contexts/WidgetUiContext";
import { buildWidgetStyles } from "./utils/widgetStyles";
import { useWidgetApi } from "./hooks/useWidgetApi";

const rawApiBaseUrl = (import.meta.env.VITE_ENDPOINT || "").replace(/\/$/, "");
const apiBaseUrl = (() => {
  if (typeof window === "undefined") return rawApiBaseUrl;
  const host = window.location.hostname;
  if (host === "127.0.0.1" && rawApiBaseUrl.includes("localhost")) {
    return rawApiBaseUrl.replace("localhost", "127.0.0.1");
  }
  if (host === "localhost" && rawApiBaseUrl.includes("127.0.0.1")) {
    return rawApiBaseUrl.replace("127.0.0.1", "localhost");
  }
  return rawApiBaseUrl;
})();

// ---------------------------------------------------------------------------
// Default config – used as fallback while/if API data is unavailable
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// Skeleton / loading placeholder shown while registering + fetching config
// ---------------------------------------------------------------------------
function WidgetSkeleton({ position = "bottom-right" }) {
  const posStyle = {
    position: "fixed",
    zIndex: 9999,
    ...(position === "top-left" ? { top: 24, left: 24 } : {}),
    ...(position === "top-right" ? { top: 24, right: 24 } : {}),
    ...(position === "bottom-left" ? { bottom: 24, left: 24 } : {}),
    ...(position !== "top-left" &&
    position !== "top-right" &&
    position !== "bottom-left"
      ? { bottom: 24, right: 24 }
      : {}),
  };

  return (
    <div style={posStyle}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #93c5fd 0%, #3b82f6 100%)",
          opacity: 0.7,
          animation: "aisw-pulse 1.4s ease-in-out infinite",
        }}
      />
      <style>{`
        @keyframes aisw-pulse {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50%        { opacity: 1;   transform: scale(1.08); }
        }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
export default function App({ initialOptions = {}, styleContainer = null }) {
  const requestedAppId = String(initialOptions.appId || "");

  // ── Widget API hook (handles Flow 1 & 2 automatically) ───────────────────
  const api = useWidgetApi({ apiBaseUrl, chatbotId: requestedAppId });

  // ── Fetch config once the widget is registered / verified ────────────────
  const [config, setConfig] = useState(defaultConfig);
  const [configFetched, setConfigFetched] = useState(false);

  useEffect(() => {
    if (!api.isReady || configFetched || !requestedAppId) return;
    setConfigFetched(true);
    api.fetchConfig().then((raw) => {
      if (!raw) return; // error already logged inside the hook
      const merged = {
        ...defaultConfig,
        ...raw,
        colors: { ...defaultConfig.colors, ...(raw.colors || {}) },
        widget: {
          ...defaultConfig.widget,
          ...(raw.widget || {}),
          // Allow host-page overrides on top of API values
          ...(initialOptions.widget || {}),
        },
        features: { ...defaultConfig.features, ...(raw.features || {}) },
      };
      setConfig(merged);
    });
  }, [api.isReady, configFetched, requestedAppId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Inject CSS variables into the shadow root / document head ────────────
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

  // ── Hide everything until registration + config are both done ─────────────
  const isBooting = api.isRegistering || (!api.isReady && !api.registerError);
  const isLoadingCfg = api.isReady && api.isLoadingConfig;

  if (isBooting || isLoadingCfg) {
    return null; // show nothing until the widget is fully ready
  }

  // If there was a fatal registration error and no config, still try to render
  // with defaults so the widget button is visible.
  return (
    <WidgetUiProvider config={config} api={api}>
      <Widget />
    </WidgetUiProvider>
  );
}
