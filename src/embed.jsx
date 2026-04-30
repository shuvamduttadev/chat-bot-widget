const DEFAULTS = {
  appId: "",
  endpoint: "http://localhost:8000",
  // URL where the iframe app is hosted (built by `npm run build`)
  baseUrl: "http://localhost:5173",
  position: "bottom-right",
  title: "Vicky S",
  subtitle: "Support Specialist",
  greeting: "Hello! How can I help you today?",
  logo: "",
  colors: {
    primary: "#B86B4B",
    primaryDark: "#8F4E36",
    accent: "#FCE8DE",
    surface: "#FFFFFF",
    surfaceAlt: "#FFF6F0",
    border: "#E6C9BC",
    text: "#3B2F2A",
    muted: "#7A6C65",
  },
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

function normalizeBaseUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  return raw.replace(/\/$/, "");
}

function mountWidget(config) {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  if (!baseUrl) throw new Error("AISupportWidget: `baseUrl` is required for iframe embed.");

  const host = document.createElement("div");
  host.id = "ai-support-widget-root";
  host.style.cssText = positionStyles(config.position);
  document.body.appendChild(host);

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "Open chat");
  button.textContent = "Chat";
  button.style.cssText = [
    "width: 56px",
    "height: 56px",
    "border-radius: 50%",
    "border: none",
    "cursor: pointer",
    "color: #fff",
    "font-size: 12px",
    "font-weight: 700",
    "letter-spacing: 0.02em",
    "line-height: 1",
    "display: inline-flex",
    "align-items: center",
    "justify-content: center",
    "background: linear-gradient(135deg, " + (config.colors?.primary || "#B86B4B") + ", " + (config.colors?.primaryDark || "#8F4E36") + ")",
    "box-shadow: 0 10px 24px rgba(0,0,0,0.18)",
  ].join("; ");
  host.appendChild(button);

  const iframe = document.createElement("iframe");
  iframe.title = "AI Support Widget";
  iframe.style.cssText = [
    "display: none",
    "border: 0",
    "width: 420px",
    "height: 720px",
    "border-radius: 24px",
    "overflow: hidden",
    "box-shadow: 0 12px 40px rgba(0,0,0,0.12)",
    "background: transparent",
  ].join("; ");
  iframe.allow = "clipboard-read; clipboard-write";
  host.appendChild(iframe);

  const origin = new URL(baseUrl).origin;
  let isOpen = false;
  let isReady = false;

  const postInit = () => {
    iframe.contentWindow?.postMessage(
      { type: "AISW_INIT", config },
      origin
    );
  };

  const postOpen = (path) => {
    iframe.contentWindow?.postMessage({ type: "AISW_OPEN", path }, origin);
  };

  const applyLayout = () => {
    const mm = window.matchMedia?.("(max-width: 640px)");
    const isMobile = !!mm?.matches;

    if (isMobile) {
      host.style.cssText = "position: fixed; inset: 0; z-index: 9999;";
      button.style.position = "fixed";
      button.style.right = "24px";
      button.style.bottom = "24px";
      iframe.style.width = "100vw";
      iframe.style.height = "100vh";
      iframe.style.borderRadius = "0";
    } else {
      host.style.cssText = positionStyles(config.position);
      button.style.position = "static";
      iframe.style.width = "420px";
      iframe.style.height = "720px";
      iframe.style.borderRadius = "24px";
    }

    button.style.display = isOpen ? "none" : "inline-flex";
    iframe.style.display = isOpen ? "block" : "none";
  };

  const onMessage = (event) => {
    if (event.origin !== origin) return;
    const data = event.data;
    if (!data || typeof data !== "object") return;

    if (data.type === "AISW_READY") {
      isReady = true;
      postInit();
    }

    if (data.type === "AISW_CLOSE") {
      isOpen = false;
      applyLayout();
    }
  };

  window.addEventListener("message", onMessage);

  iframe.addEventListener("load", () => {
    // If READY was missed for any reason, still try to send init on load.
    postInit();
    // Ensure the iframe app opens even if it ignores messages.
    try {
      iframe.contentWindow?.postMessage({ type: "AISW_OPEN" }, origin);
    } catch {
      // ignore
    }
  });

  const mm = window.matchMedia?.("(max-width: 640px)");
  const onMm = () => applyLayout();
  mm?.addEventListener?.("change", onMm);

  const open = (path = "/home") => {
    isOpen = true;
    applyLayout();

    if (!iframe.src) {
      const sep = String(path).includes("?") ? "&" : "?";
      iframe.src = `${baseUrl}${String(path).startsWith("/") ? "" : "/"}${path}${sep}open=1`;
      return;
    }

    if (isReady) postOpen(path);
    else iframe.contentWindow?.postMessage({ type: "AISW_OPEN", path }, origin);
  };

  const close = () => {
    isOpen = false;
    applyLayout();
    try {
      iframe.contentWindow?.postMessage({ type: "AISW_CLOSE" }, origin);
    } catch {
      // ignore
    }
  };

  button.addEventListener("click", () => open("/home"));

  const api = {
    host,
    iframe,
    destroy() {
      window.removeEventListener("message", onMessage);
      mm?.removeEventListener?.("change", onMm);
      host.remove();
    },
    open,
    close,
  };

  applyLayout();
  return api;
}

window.AISupportWidget = {
  init(options = {}) {
    return mountWidget(merge(DEFAULTS, options));
  },
};
