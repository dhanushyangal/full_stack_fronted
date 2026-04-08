import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
// Dev: proxy /api → VITE_PROXY_TARGET (default http://localhost:3001). Production (Vercel): set VITE_API_URL in the dashboard so fetch() hits your live API (dev proxy is not used in prod build).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const proxyTarget = (env.VITE_PROXY_TARGET || "http://localhost:3001").replace(/\/$/, "");
  const devPort = Number(env.VITE_DEV_PORT) || 5173;

  return {
    server: {
      host: "::",
      port: devPort,
      strictPort: false,
      hmr: {
        overlay: false,
      },
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
