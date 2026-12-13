import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// TensorFlow's pose-detection package still imports this browser global
// as a named export, even when we only use MoveNet.
export default defineConfig({
  optimizeDeps: { exclude: ["@mediapipe/pose"] },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Keep the Android wrapper's /manifest.json and replace CRA's worker in place.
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
    {
      name: "mediapipe-pose-export",
      transform(code, id) {
        if (id.split("?")[0].endsWith("/@mediapipe/pose/pose.js")) {
          return `${code}\nexport const { Pose } = globalThis;`;
        }
      },
    },
  ],
});
