import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwind()],
  server: { proxy: { "/api": process.env.BITSTRUQ_API ?? "http://127.0.0.1:8000" } },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2022",
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: (id) =>
          id.includes("alasql") ? "alasql" : id.includes("@codemirror") || id.includes("@lezer") || id.includes("@uiw") ? "editor" : undefined,
      },
    },
  },
  test: { environment: "node" },
  preview: { proxy: { "/api": process.env.BITSTRUQ_API ?? "http://127.0.0.1:8000" } },
});
