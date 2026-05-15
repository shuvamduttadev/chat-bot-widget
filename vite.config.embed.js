import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Legacy script-embed build (shadow DOM). Kept as an optional build target.
export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": "\"production\"",
    "process.env": "{}",
  },
  build: {
    outDir: "dist",
    cssMinify: 'lightningcss', 
    lib: {
      entry: "src/embed.jsx",
      name: "ChatbotWidget",
      formats: ["iife"],
      fileName: () => "chatbot-widget.iife.js",
    },
    rollupOptions: {
      external: [],
    },
  },
});

