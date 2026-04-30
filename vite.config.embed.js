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
    outDir: "dist-embed",
    cssMinify: 'lightningcss', 
    lib: {
      entry: "src/embed.jsx",
      name: "AISupportWidget",
      formats: ["iife"],
      fileName: () => "ai-support-widget.iife.js",
    },
    rollupOptions: {
      external: [],
    },
  },
});

