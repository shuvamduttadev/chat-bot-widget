import appConfigs from "../mock/app-configs.json";

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function normalizeHex(value) {
  const raw = String(value || "").trim().replace(/^#/, "");
  if (raw.length === 3) {
    return `#${raw.split("").map((ch) => ch + ch).join("")}`.toUpperCase();
  }
  if (raw.length === 6) {
    return `#${raw}`.toUpperCase();
  }
  return "#000000";
}

function hexToRgb(hex) {
  const clean = normalizeHex(hex).replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }) {
  const rr = clampByte(r).toString(16).padStart(2, "0");
  const gg = clampByte(g).toString(16).padStart(2, "0");
  const bb = clampByte(b).toString(16).padStart(2, "0");
  return `#${rr}${gg}${bb}`.toUpperCase();
}

function mix(hexA, hexB, ratio) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratio));
  return rgbToHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

function darken(hex, ratio) {
  return mix(hex, "#000000", ratio);
}

function lighten(hex, ratio) {
  return mix(hex, "#FFFFFF", ratio);
}

export function deriveColors(primaryColor, textColor) {
  const primary = normalizeHex(primaryColor);
  const text = normalizeHex(textColor);
  return {
    primary,
    primaryDark: darken(primary, 0.2),
    accent: lighten(primary, 0.84),
    surface: "#FFFFFF",
    surfaceAlt: lighten(primary, 0.93),
    border: lighten(primary, 0.72),
    text,
    muted: lighten(text, 0.38),
  };
}

export function normalizeAppConfiguration(appConfig, defaults) {
  const merged = {
    ...defaults,
    ...appConfig,
    theme: { ...(defaults.theme || {}), ...(appConfig.theme || {}) },
    widget: { ...(defaults.widget || {}), ...(appConfig.widget || {}) },
    features: { ...(defaults.features || {}), ...(appConfig.features || {}) },
  };

  return {
    appId: merged.appId,
    endpoint: merged.endpoint,
    title: merged.title,
    subtitle: merged.subtitle,
    logo: merged.logo,
    greeting: merged.greeting,
    colors: deriveColors(merged.theme.primaryColor, merged.theme.textColor),
    widget: merged.widget,
    features: merged.features,
  };
}

export async function fetchAppConfiguration(appId, defaults) {
  const key = String(appId || "");
  const found = appConfigs[key];
  const payload = found || { appId: key };
  return normalizeAppConfiguration(payload, defaults);
}

