import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// These legacy MediaPipe packages publish browser globals, even in their
// "module" entry points. Expose only what the camera screens import.
const mediaPipeExports = {
  "@mediapipe/pose": "Pose, POSE_CONNECTIONS",
  "@mediapipe/drawing_utils": "drawConnectors, drawLandmarks",
};

export default defineConfig({
  optimizeDeps: { exclude: Object.keys(mediaPipeExports) },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "legacy-mediapipe-exports",
      transform(code, id) {
        for (const [pkg, names] of Object.entries(mediaPipeExports)) {
          if (id.split("?")[0].endsWith(`/${pkg}/${pkg.split("/")[1]}.js`)) {
            return `${code}\nexport const { ${names} } = globalThis;`;
          }
        }
      },
    },
  ],
});
