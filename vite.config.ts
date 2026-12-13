import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Keep the Android wrapper's /manifest.json and the existing worker URL.
      manifest: false,
      filename: "service-worker.js",
      injectRegister: "inline",
      workbox: {
        // Open tabs still need their build's lazy routes until they close.
        skipWaiting: false,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        inlineWorkboxRuntime: true,
        // Only cache build output. Detector runtimes and models stay online.
        globPatterns: [
          "index.html", "manifest.json", "favicon.ico", "logo*.png",
          "assets/*.{js,css,woff2,png,jpg}",
        ],
        globIgnores: ["assets/detector-*.js", "assets/vision_wasm_*.js"],
        navigateFallback: "index.html",
        navigateFallbackDenylist: [/^\/_/, /^\/(?:api|auth)(?:[/?]|$)/, /^[^?]*\./],
      },
    }),
  ],
});
