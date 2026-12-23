import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const DEV_PORT = 5173;
const DEFAULT_API_TARGET = "http://localhost:3000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: DEV_PORT,
    strictPort: true,
    proxy: { "/api": process.env.API_PROXY_TARGET ?? DEFAULT_API_TARGET },
  },
});
