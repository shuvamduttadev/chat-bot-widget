import React from "react";
import Widget from "./Widget2";
import { WidgetUiProvider } from "./contexts/WidgetUiContext";
const env = import.meta.env;
export default function App() {
  return (
    <WidgetUiProvider>
      <Widget config={{
        appId: env.VITE_APP_ID || "demo-app",
        endpoint: env.VITE_ENDPOINT || "http://localhost:8000",
        title: env.VITE_TITLE || "Vicky S",
        subtitle: env.VITE_SUBTITLE || "Support Specialist",
        greeting: env.VITE_GREETING || "Hello! How can I help you today?",
        logo:"https://www.codesfolio.com/_next/image?url=%2Fimages%2Fcodesfolio-logo.png&w=128&q=75",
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
      }} />
    </WidgetUiProvider>
  );
}
