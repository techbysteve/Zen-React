import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// TensorFlow's pose-detection package still imports this browser global
// as a named export, even when we only use MoveNet.
export default defineConfig({
  optimizeDeps: { exclude: ["@mediapipe/pose"] },
  plugins: [
    react(),
    tailwindcss(),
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
