import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Iframe/standalone app build (serves /home, /messages, /chat/:session_id)
export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": "\"production\"",
    "process.env": "{}",
  },
});

